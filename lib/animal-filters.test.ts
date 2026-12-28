import { describe, expect, it } from "vitest";
import type { Animal } from "@/lib/animals";
import {
  AGES,
  SPECIES,
  ageBand,
  availableNeeds,
  filterAnimals,
  filtersHref,
  hasActiveFilters,
  noFilters,
  resolveSpecies,
  sortAnimals,
  toggleNeed,
  withSort,
  type Filters,
  parseFilters,
} from "./animal-filters";

// Only the fields the filters read; the cast skips the rest of the query result
function animal(fields: Partial<Animal> & { _id: string }): Animal {
  return {
    species: "dog",
    size: null,
    ageMonths: null,
    ...fields,
  } as Animal;
}

const ids = (animals: Animal[]) => animals.map((a) => a._id);

describe("parseFilters", () => {
  it("reads known values from the URL", () => {
    const params = new URLSearchParams("species=dog&size=small&age=young");
    expect(parseFilters(params)).toEqual({
      species: "dog",
      size: "small",
      age: "young",
      gender: "all",
      needs: [],
      sort: "arrival",
      sortDir: "desc",
    });
  });

  it("reads the three age filter groups for either species and ignores old stage names", () => {
    expect(parseFilters(new URLSearchParams("species=cat&age=young")).age).toBe(
      "young",
    );
    expect(parseFilters(new URLSearchParams("age=adult")).age).toBe("adult");
    expect(parseFilters(new URLSearchParams("age=senior")).age).toBe("senior");
    // old detailed stage names are no longer valid URL filter values
    expect(parseFilters(new URLSearchParams("species=dog&age=puppy")).age).toBe(
      "all",
    );
    expect(parseFilters(new URLSearchParams("species=cat&age=kitten")).age).toBe(
      "all",
    );
  });

  it("falls back to dogs, and to 'all' for size and age", () => {
    expect(parseFilters(new URLSearchParams())).toEqual(noFilters);
    expect(
      parseFilters(new URLSearchParams("species=bird&size=huge&age=")),
    ).toEqual(noFilters);
  });
});

describe("ageBand", () => {
  it("gives dogs three stages (<1 y, 1–7 y, 7+ y)", () => {
    expect(ageBand("dog", 0)).toBe("young");
    expect(ageBand("dog", 11)).toBe("young");
    expect(ageBand("dog", 12)).toBe("adult");
    expect(ageBand("dog", 83)).toBe("adult");
    expect(ageBand("dog", 84)).toBe("senior");
    expect(ageBand("dog", 300)).toBe("senior");
  });

  it("gives cats three stages (<3 y, 3–10 y, 11+ y)", () => {
    expect(ageBand("cat", 0)).toBe("young");
    expect(ageBand("cat", 35)).toBe("young");
    expect(ageBand("cat", 36)).toBe("adult");
    expect(ageBand("cat", 131)).toBe("adult");
    expect(ageBand("cat", 132)).toBe("senior");
    expect(ageBand("cat", 300)).toBe("senior");
  });

  it("can reach every stage of every species", () => {
    for (const species of SPECIES) {
      const reached = new Set<string>();
      for (let months = 0; months <= 400; months++) {
        reached.add(ageBand(species, months));
      }
      expect([...reached]).toEqual([...AGES]);
    }
  });
});

describe("filterAnimals", () => {
  const puppy = animal({ _id: "puppy", size: ["small"], ageMonths: 5 });
  const juvenile = animal({ _id: "juvenile", size: ["medium"], ageMonths: 10 });
  const youngMedium = animal({ _id: "young", size: ["medium"], ageMonths: 20 });
  const adultRange = animal({
    _id: "range",
    size: ["medium", "large"],
    ageMonths: 60,
  });
  const wideRange = animal({
    _id: "wide",
    size: ["large", "small"], // unordered on purpose
    ageMonths: 40,
  });
  const kitten = animal({ _id: "kitten", species: "cat", ageMonths: 3 });
  const adultCat = animal({ _id: "adultcat", species: "cat", ageMonths: 50 });
  const unknownAge = animal({ _id: "noage", size: ["small"] });
  const all = [
    puppy,
    juvenile,
    youngMedium,
    adultRange,
    wideRange,
    kitten,
    adultCat,
    unknownAge,
  ];
  const dogs = noFilters;
  const cats: Filters = { ...noFilters, species: "cat" };

  it("shows dogs by default and only the chosen species", () => {
    expect(ids(filterAnimals(all, dogs))).toEqual([
      "puppy",
      "juvenile",
      "young",
      "range",
      "wide",
      "noage",
    ]);
    expect(ids(filterAnimals(all, cats))).toEqual(["kitten", "adultcat"]);
  });

  it("matches a single size exactly", () => {
    expect(ids(filterAnimals(all, { ...dogs, size: "small" }))).toEqual([
      "puppy",
      "wide",
      "noage",
    ]);
  });

  it("matches every size inside a two-size range", () => {
    const medium = ids(filterAnimals(all, { ...dogs, size: "medium" }));
    expect(medium).toEqual(["juvenile", "young", "range", "wide"]); // small+large covers medium
    const large = ids(filterAnimals(all, { ...dogs, size: "large" }));
    expect(large).toEqual(["range", "wide"]);
  });

  it("never matches a size filter for animals without a size", () => {
    for (const size of ["small", "medium", "large"] as const) {
      expect(ids(filterAnimals(all, { ...cats, size }))).toEqual([]);
    }
  });

  it("ignores size values it does not know", () => {
    const odd = animal({ _id: "odd", size: ["gigantic"] });
    expect(filterAnimals([odd], { ...dogs, size: "large" })).toEqual([]);
  });

  it("filters dogs by age group and drops animals with an unknown age", () => {
    expect(ids(filterAnimals(all, { ...dogs, age: "young" }))).toEqual([
      "puppy",
      "juvenile",
    ]);
    expect(ids(filterAnimals(all, { ...dogs, age: "adult" }))).toEqual([
      "young",
      "range",
      "wide", // 40 months
    ]);
    expect(ids(filterAnimals(all, { ...dogs, age: "senior" }))).toEqual([]);
  });

  it("filters cats by their own age group boundaries", () => {
    expect(ids(filterAnimals(all, { ...cats, age: "young" }))).toEqual([
      "kitten",
    ]);
    expect(ids(filterAnimals(all, { ...cats, age: "adult" }))).toEqual([
      "adultcat",
    ]);
    expect(ids(filterAnimals(all, { ...cats, age: "senior" }))).toEqual([]);
  });

  it("combines the filters", () => {
    const result = filterAnimals(all, {
      species: "dog",
      size: "medium",
      age: "adult",
      gender: "all",
      needs: [],
      sort: "arrival",
      sortDir: "desc",
    });
    expect(ids(result)).toEqual(["young", "range", "wide"]);
  });
});

describe("resolveSpecies", () => {
  const dog = animal({ _id: "d" });
  const cat = animal({ _id: "c", species: "cat" });

  it("keeps the chosen species when it has animals", () => {
    expect(resolveSpecies([dog, cat], noFilters)).toBe(noFilters);
    expect(resolveSpecies([dog], noFilters)).toBe(noFilters);
  });

  it("switches to cats when there are no dogs, and resets size, age and needs", () => {
    const stale: Filters = {
      species: "dog",
      size: "small",
      age: "young",
      gender: "male",
      needs: ["blind"],
      sort: "name",
      sortDir: "desc",
    };
    expect(resolveSpecies([cat], stale)).toEqual({
      species: "cat",
      size: "all",
      age: "all",
      gender: "male", // gender applies to both species, so it stays
      needs: [],
      sort: "name", // sort applies to both species, so it stays
      sortDir: "desc",
    });
  });

  it("changes nothing for an empty list", () => {
    expect(resolveSpecies([], noFilters)).toBe(noFilters);
  });
});

describe("hasActiveFilters", () => {
  it("ignores the species, which is always chosen", () => {
    expect(hasActiveFilters(noFilters)).toBe(false);
    expect(hasActiveFilters({ ...noFilters, species: "cat" })).toBe(false);
  });

  it("is true once a size, an age, a gender or a need is chosen", () => {
    expect(hasActiveFilters({ ...noFilters, gender: "female" })).toBe(true);
    expect(hasActiveFilters({ ...noFilters, age: "senior" })).toBe(true);
    expect(hasActiveFilters({ ...noFilters, size: "small" })).toBe(true);
    expect(hasActiveFilters({ ...noFilters, needs: ["any"] })).toBe(true);
  });
});

describe("filtersHref", () => {
  it("keeps the plain address when nothing is filtered", () => {
    expect(filtersHref(noFilters)).toBe("/animals");
  });

  it("leaves 'all' and the default species out of the query", () => {
    expect(filtersHref({ ...noFilters, size: "large" })).toEqual({
      pathname: "/animals",
      query: { size: "large" },
    });
    expect(
      filtersHref({
        species: "dog",
        size: "small",
        age: "young",
        gender: "all",
        needs: [],
        sort: "arrival",
        sortDir: "desc",
      }),
    ).toEqual({
      pathname: "/animals",
      query: { size: "small", age: "young" },
    });
  });

  it("keeps the species when it is not the default", () => {
    expect(
      filtersHref({
        species: "cat",
        size: "all",
        age: "young",
        gender: "all",
        needs: [],
        sort: "arrival",
        sortDir: "desc",
      }),
    ).toEqual({
      pathname: "/animals",
      query: { species: "cat", age: "young" },
    });
  });

  it("writes the needs as one comma-separated value", () => {
    expect(filtersHref({ ...noFilters, needs: ["any"] })).toEqual({
      pathname: "/animals",
      query: { needs: "any" },
    });
    expect(filtersHref({ ...noFilters, needs: ["blind", "deaf"] })).toEqual({
      pathname: "/animals",
      query: { needs: "blind,deaf" },
    });
  });
});

describe("special needs", () => {
  const blind = animal({ _id: "blind", specialNeeds: ["blind"] });
  const blindDeaf = animal({ _id: "bd", specialNeeds: ["blind", "deaf"] });
  const diabetic = animal({ _id: "diabetic", specialNeeds: ["diabetes"] });
  const healthy = animal({ _id: "healthy", specialNeeds: [] });
  const unknown = animal({ _id: "unknown", specialNeeds: null });
  const felv = animal({
    _id: "felv",
    species: "cat",
    specialNeeds: ["felv", "allergies"],
  });
  const all = [blind, blindDeaf, diabetic, healthy, unknown, felv];

  describe("parseFilters", () => {
    it("reads one need, several needs, or 'any'", () => {
      expect(parseFilters(new URLSearchParams("needs=any")).needs).toEqual([
        "any",
      ]);
      expect(parseFilters(new URLSearchParams("needs=blind")).needs).toEqual([
        "blind",
      ]);
      expect(
        parseFilters(new URLSearchParams("needs=blind,deaf")).needs,
      ).toEqual(["blind", "deaf"]);
    });

    it("puts needs in display order and drops duplicates and unknown values", () => {
      expect(
        parseFilters(new URLSearchParams("needs=diabetes,flying,blind,blind"))
          .needs,
      ).toEqual(["blind", "diabetes"]);
      expect(parseFilters(new URLSearchParams("needs=flying")).needs).toEqual(
        [],
      );
    });

    it("lets 'any' win over specific needs", () => {
      expect(
        parseFilters(new URLSearchParams("needs=blind,any")).needs,
      ).toEqual(["any"]);
    });
  });

  describe("filterAnimals", () => {
    const dogs = noFilters;

    it("'any' keeps animals with at least one need", () => {
      expect(ids(filterAnimals(all, { ...dogs, needs: ["any"] }))).toEqual([
        "blind",
        "bd",
        "diabetic",
      ]);
    });

    it("matches animals with ANY of the chosen needs", () => {
      expect(ids(filterAnimals(all, { ...dogs, needs: ["blind"] }))).toEqual([
        "blind",
        "bd",
      ]);
      expect(
        ids(filterAnimals(all, { ...dogs, needs: ["deaf", "diabetes"] })),
      ).toEqual(["bd", "diabetic"]);
    });

    it("combines with the other filters and respects the species", () => {
      expect(
        ids(filterAnimals(all, { ...dogs, size: "small", needs: ["any"] })),
      ).toEqual([]);
      expect(
        ids(filterAnimals(all, { ...dogs, species: "cat", needs: ["any"] })),
      ).toEqual(["felv"]);
    });
  });

  describe("availableNeeds", () => {
    it("lists only the needs the species has, in display order", () => {
      expect(availableNeeds(all, "dog")).toEqual(["blind", "deaf", "diabetes"]);
      expect(availableNeeds(all, "cat")).toEqual(["felv", "allergies"]);
    });

    it("is empty when no animal has a need", () => {
      expect(availableNeeds([healthy, unknown], "dog")).toEqual([]);
    });
  });

  describe("toggleNeed", () => {
    it("adds and removes a need, keeping display order", () => {
      expect(toggleNeed([], "deaf")).toEqual(["deaf"]);
      expect(toggleNeed(["deaf"], "blind")).toEqual(["blind", "deaf"]);
      expect(toggleNeed(["blind", "deaf"], "blind")).toEqual(["deaf"]);
    });

    it("replaces 'any' with the picked need", () => {
      expect(toggleNeed(["any"], "deaf")).toEqual(["deaf"]);
    });
  });
});

describe("gender", () => {
  const female = animal({ _id: "f", gender: "female" });
  const male = animal({ _id: "m", gender: "male" });
  const unknown = animal({ _id: "u", gender: null });
  const all = [female, male, unknown];

  it("is read from the address, and unknown values are ignored", () => {
    expect(parseFilters(new URLSearchParams("gender=female")).gender).toBe(
      "female",
    );
    expect(parseFilters(new URLSearchParams("gender=other")).gender).toBe("all");
  });

  it("keeps only animals of that gender", () => {
    expect(ids(filterAnimals(all, { ...noFilters, gender: "female" }))).toEqual([
      "f",
    ]);
    expect(ids(filterAnimals(all, { ...noFilters, gender: "male" }))).toEqual([
      "m",
    ]);
    expect(ids(filterAnimals(all, noFilters))).toEqual(["f", "m", "u"]);
  });

  it("goes into the address", () => {
    expect(filtersHref({ ...noFilters, gender: "male" })).toEqual({
      pathname: "/animals",
      query: { gender: "male" },
    });
  });
});

describe("sort", () => {
  const older = animal({
    _id: "older",
    name: "Zoe",
    ageMonths: 48,
    estimatedBirthDate: "2022-12-01",
    arrivalDate: "2025-01-10",
  });
  const younger = animal({
    _id: "younger",
    name: "bella",
    ageMonths: 6,
    estimatedBirthDate: "2026-06-15",
    arrivalDate: "2026-03-01",
  });
  const sameMonthYounger = animal({
    _id: "same-younger",
    name: "Max",
    ageMonths: 6,
    estimatedBirthDate: "2026-06-20",
    arrivalDate: "2025-06-15",
  });
  const missing = animal({
    _id: "missing",
    name: null,
    ageMonths: null,
    estimatedBirthDate: null,
    arrivalDate: null,
  });
  const all = [older, missing, younger, sameMonthYounger];

  it("reads known sort values and directions from the URL and ignores unknown ones", () => {
    expect(parseFilters(new URLSearchParams("sort=name")).sort).toBe("name");
    expect(parseFilters(new URLSearchParams("sort=name")).sortDir).toBe("asc");
    expect(
      parseFilters(new URLSearchParams("sort=name&dir=desc")).sortDir,
    ).toBe("desc");
    expect(parseFilters(new URLSearchParams("sort=age")).sortDir).toBe("asc");
    expect(parseFilters(new URLSearchParams("sort=arrival")).sortDir).toBe(
      "desc",
    );
    expect(parseFilters(new URLSearchParams("dir=asc"))).toMatchObject({
      sort: "arrival",
      sortDir: "asc",
    });
    expect(
      parseFilters(new URLSearchParams("sort=random&dir=sideways")),
    ).toMatchObject({
      sort: "arrival",
      sortDir: "desc",
    });
  });

  it("leaves default sort and direction out of the URL and ignores them in hasActiveFilters", () => {
    expect(filtersHref({ ...noFilters, sort: "arrival", sortDir: "desc" })).toBe(
      "/animals",
    );
    expect(filtersHref({ ...noFilters, sort: "arrival", sortDir: "asc" })).toEqual({
      pathname: "/animals",
      query: { dir: "asc" },
    });
    expect(filtersHref({ ...noFilters, sort: "name", sortDir: "asc" })).toEqual({
      pathname: "/animals",
      query: { sort: "name" },
    });
    expect(
      filtersHref({ ...noFilters, sort: "name", sortDir: "desc" }),
    ).toEqual({
      pathname: "/animals",
      query: { sort: "name", dir: "desc" },
    });
    expect(hasActiveFilters({ ...noFilters, sort: "age", sortDir: "desc" })).toBe(
      false,
    );
  });

  it("flips direction when selecting the same sort and resets when switching", () => {
    const byName = withSort(noFilters, "name");
    expect(byName).toMatchObject({ sort: "name", sortDir: "asc" });
    expect(withSort(byName, "name")).toMatchObject({
      sort: "name",
      sortDir: "desc",
    });
    expect(withSort(withSort(byName, "name"), "name")).toMatchObject({
      sort: "name",
      sortDir: "asc",
    });
    expect(withSort({ ...noFilters, sort: "name", sortDir: "desc" }, "age")).toMatchObject({
      sort: "age",
      sortDir: "asc",
    });
    expect(withSort(noFilters, "arrival")).toMatchObject({
      sort: "arrival",
      sortDir: "asc",
    });
  });

  it("sorts by name A–Z and Z–A, case-insensitively, with missing names last", () => {
    expect(ids(sortAnimals(all, "name", "asc", "en"))).toEqual([
      "younger",
      "same-younger",
      "older",
      "missing",
    ]);
    expect(ids(sortAnimals(all, "name", "desc", "en"))).toEqual([
      "older",
      "same-younger",
      "younger",
      "missing",
    ]);
  });

  it("sorts by age youngest or oldest first (birth date tie-breaker), with unknown age last", () => {
    expect(ids(sortAnimals(all, "age", "asc"))).toEqual([
      "same-younger",
      "younger",
      "older",
      "missing",
    ]);
    expect(ids(sortAnimals(all, "age", "desc"))).toEqual([
      "older",
      "younger",
      "same-younger",
      "missing",
    ]);
  });

  it("breaks age ties using the new estimatedBirth object (missing day defaults to 15)", () => {
    const early = animal({
      _id: "early",
      ageMonths: 6,
      estimatedBirth: { year: 2026, month: 6, day: 5 },
      estimatedBirthDate: null,
    });
    const mid = animal({
      _id: "mid",
      ageMonths: 6,
      estimatedBirth: { year: 2026, month: 6, day: null },
      estimatedBirthDate: null,
    });
    const late = animal({
      _id: "late",
      ageMonths: 6,
      estimatedBirth: { year: 2026, month: 6, day: 25 },
      estimatedBirthDate: null,
    });
    expect(ids(sortAnimals([early, late, mid], "age", "asc"))).toEqual([
      "late",
      "mid",
      "early",
    ]);
  });

  it("sorts by arrival date newest or oldest first, with missing dates last", () => {
    expect(ids(sortAnimals(all, "arrival", "desc"))).toEqual([
      "younger",
      "same-younger",
      "older",
      "missing",
    ]);
    expect(ids(sortAnimals(all, "arrival", "asc"))).toEqual([
      "older",
      "same-younger",
      "younger",
      "missing",
    ]);
  });

  it("does not mutate the input array", () => {
    const copy = [...all];
    sortAnimals(all, "name");
    expect(ids(all)).toEqual(ids(copy));
  });
});
