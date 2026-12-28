// Filters for the animals listing. They live in the URL
// (?species=cat&age=junior), so a filtered view can be shared. This file is
// plain TypeScript with no React, so the same rules can be reused anywhere.
import { birthDateKey } from "@/lib/age";
import type { Animal } from "@/lib/animals";
import { SPECIAL_NEEDS, type SpecialNeed } from "@/lib/special-needs";

export const SPECIES = ["dog", "cat"] as const;
export const SIZES = ["small", "medium", "large"] as const;
export const GENDERS = ["female", "male"] as const;
export const SORTS = ["arrival", "name", "age"] as const;
export const SORT_DIRS = ["asc", "desc"] as const;

export type Species = (typeof SPECIES)[number];
// The species shown when the address names none. It is left out of the URL.
export const DEFAULT_SPECIES: Species = "dog";
export type SortOption = (typeof SORTS)[number];
export type SortDir = (typeof SORT_DIRS)[number];
// Default order matches ANIMALS_QUERY (order(arrivalDate desc)). Left out of
// the URL so the plain listing keeps its clean /animals address.
export const DEFAULT_SORT: SortOption = "arrival";
// Natural first direction for each sort option; left out of the URL when it
// matches the option's default.
export const DEFAULT_SORT_DIR: Record<SortOption, SortDir> = {
  arrival: "desc",
  name: "asc",
  age: "asc",
};

// Life stages, youngest first. Both species share the same three buckets,
// though their month cutoffs differ below.
export const AGES = ["young", "adult", "senior"] as const;

// The age in months at which each stage ENDS, in the same order as AGES. The
// last stage has no end, so it has no limit.
// Dogs: young <1 y, adult 1–7 y, senior 7+ y.
// Cats: young <3 y, adult 3–10 y, senior 11+ y.
const AGE_LIMITS = {
  dog: [12, 84],
  cat: [36, 132],
} as const satisfies Record<Species, readonly number[]>;

type Option<T extends readonly string[]> = "all" | T[number];
export type SizeFilter = Option<typeof SIZES>;
export type AgeStage = (typeof AGES)[number];
export type AgeFilter = Option<typeof AGES>;
export type GenderFilter = Option<typeof GENDERS>;

// "any" means any special need at all. Otherwise the list holds the specific
// needs the visitor picked, and an animal matches if it has at least one of
// them. An empty list means no filter.
export const NEEDS_ANY = "any";
export type NeedsFilterValue = SpecialNeed | typeof NEEDS_ANY;

// A species is always chosen (there is no "all"), so each one can show its own
// age stages.
export type Filters = {
  species: Species;
  size: SizeFilter;
  age: AgeFilter;
  gender: GenderFilter;
  needs: readonly NeedsFilterValue[];
  sort: SortOption;
  sortDir: SortDir;
};

export const noFilters: Filters = {
  species: DEFAULT_SPECIES,
  size: "all",
  age: "all",
  gender: "all",
  needs: [],
  sort: DEFAULT_SORT,
  sortDir: DEFAULT_SORT_DIR[DEFAULT_SORT],
};

// Anything that is not a known value (typos, old links) falls back
function pick<T extends string, F>(
  value: string | null,
  allowed: readonly T[],
  fallback: F,
): T | F {
  return allowed.find((option) => option === value) ?? fallback;
}

// ?needs=any, or ?needs=blind,deaf. Unknown values are dropped, "any" wins over
// specific ones, and the result is in display order so the same choice always
// gives the same address.
function parseNeeds(value: string | null): readonly NeedsFilterValue[] {
  const given = (value ?? "").split(",");
  if (given.includes(NEEDS_ANY)) return [NEEDS_ANY];
  return SPECIAL_NEEDS.filter((need) => given.includes(need));
}

export function parseFilters(params: {
  get(name: string): string | null;
}): Filters {
  const species = pick(params.get("species"), SPECIES, DEFAULT_SPECIES);
  const sort = pick(params.get("sort"), SORTS, DEFAULT_SORT);
  return {
    species,
    size: pick(params.get("size"), SIZES, "all"),
    age: pick(params.get("age"), AGES, "all"),
    gender: pick(params.get("gender"), GENDERS, "all"),
    needs: parseNeeds(params.get("needs")),
    sort,
    sortDir: pick(params.get("dir"), SORT_DIRS, DEFAULT_SORT_DIR[sort]),
  };
}

export function ageBand(species: Species, months: number): AgeStage {
  const limits: readonly number[] = AGE_LIMITS[species];
  const index = limits.findIndex((limit) => months < limit);
  return AGES[index === -1 ? AGES.length - 1 : index];
}

// The studio lets editors pick one size or two, meaning a range ("medium to
// large"). An animal matches every size inside its range. Animals without a
// size (cats) never match a size filter.
function matchesSize(animal: Animal, size: (typeof SIZES)[number]): boolean {
  const indexes = (animal.size ?? [])
    .map((value) => (SIZES as readonly string[]).indexOf(value))
    .filter((index) => index >= 0);
  if (indexes.length === 0) return false;
  const wanted = SIZES.indexOf(size);
  return Math.min(...indexes) <= wanted && wanted <= Math.max(...indexes);
}

function matchesNeeds(animal: Animal, needs: Filters["needs"]): boolean {
  if (needs.length === 0) return true;
  const has = animal.specialNeeds ?? [];
  if (needs.includes(NEEDS_ANY)) return has.length > 0;
  return needs.some((need) => has.includes(need));
}

// The needs that at least one animal of the species has, in display order.
// The filter only offers these, so no option leads to an empty list.
export function availableNeeds(
  animals: Animal[],
  species: Species,
): SpecialNeed[] {
  const present = new Set(
    animals
      .filter((animal) => animal.species === species)
      .flatMap((animal) => animal.specialNeeds ?? []),
  );
  return SPECIAL_NEEDS.filter((need) => present.has(need));
}

// The needs after ticking or unticking one. Picking a specific need replaces
// "any".
export function toggleNeed(
  needs: Filters["needs"],
  need: SpecialNeed,
): SpecialNeed[] {
  const current = needs.filter((value) => value !== NEEDS_ANY);
  const next = current.includes(need)
    ? current.filter((value) => value !== need)
    : [...current, need];
  return SPECIAL_NEEDS.filter((value) => next.includes(value));
}

export function filterAnimals(animals: Animal[], filters: Filters): Animal[] {
  return animals.filter(
    (animal) =>
      animal.species === filters.species &&
      (filters.size === "all" || matchesSize(animal, filters.size)) &&
      (filters.gender === "all" || animal.gender === filters.gender) &&
      (filters.age === "all" ||
        (animal.ageMonths !== null &&
          ageBand(filters.species, animal.ageMonths) === filters.age)) &&
      matchesNeeds(animal, filters.needs),
  );
}

// A species with no animals is a dead end, and when only one species exists
// the species buttons are hidden. So if the chosen species has no animals and
// the other one has, show the other one (with size, age and needs reset, as
// they belonged to the first).
export function resolveSpecies(animals: Animal[], filters: Filters): Filters {
  const present = new Set(animals.map((animal) => animal.species));
  if (present.has(filters.species)) return filters;
  const other = SPECIES.find((species) => present.has(species));
  return other ? { ...filters, species: other, size: "all", age: "all", needs: [] } : filters;
}

// The species always counts as chosen, so only size, age, gender and needs make a view
// "filtered".
export function hasActiveFilters(filters: Filters): boolean {
  return (
    filters.size !== "all" ||
    filters.age !== "all" ||
    filters.gender !== "all" ||
    filters.needs.length > 0
  );
}

// Next sort state after clicking an option: clicking the already-selected
// option flips its direction; clicking another resets to that option's default.
export function withSort(filters: Filters, option: SortOption): Filters {
  return {
    ...filters,
    sort: option,
    sortDir:
      filters.sort === option
        ? filters.sortDir === "asc"
          ? "desc"
          : "asc"
        : DEFAULT_SORT_DIR[option],
  };
}

// Returns a new array sorted by the chosen option and direction. Missing values
// always go last in both directions.
export function sortAnimals(
  animals: Animal[],
  sort: SortOption,
  sortDir: SortDir = DEFAULT_SORT_DIR[sort],
  locale?: string,
): Animal[] {
  const dir = sortDir === "asc" ? 1 : -1;
  return animals.toSorted((a, b) => {
    if (sort === "name") {
      if (!a.name && !b.name) return 0;
      if (!a.name) return 1;
      if (!b.name) return -1;
      return a.name.localeCompare(b.name, locale, { sensitivity: "base" }) * dir;
    }
    if (sort === "age") {
      const aDate = birthDateKey(a.estimatedBirth, a.estimatedBirthDate);
      const bDate = birthDateKey(b.estimatedBirth, b.estimatedBirthDate);
      const aKnown = a.ageMonths !== null || Boolean(aDate);
      const bKnown = b.ageMonths !== null || Boolean(bDate);
      if (!aKnown && !bKnown) return 0;
      if (!aKnown) return 1;
      if (!bKnown) return -1;
      if (a.ageMonths !== null && b.ageMonths !== null) {
        const diff = a.ageMonths - b.ageMonths;
        if (diff !== 0) return diff * dir;
      }
      // Younger = later birth date; breaks ties within the same whole month
      if (aDate && bDate) {
        return bDate.localeCompare(aDate) * dir;
      }
      return 0;
    }
    // arrival: ISO dates compare cleanly as strings (desc = newest first)
    if (!a.arrivalDate && !b.arrivalDate) return 0;
    if (!a.arrivalDate) return 1;
    if (!b.arrivalDate) return -1;
    return a.arrivalDate.localeCompare(b.arrivalDate) * dir;
  });
}

// Link target for a set of filters. Default values ("all", the default species,
// the default sort, and each sort's default direction) are left out of the URL,
// so the unfiltered page keeps the plain /animals address.
export function filtersHref(filters: Filters) {
  const { needs, sortDir, ...single } = filters;
  const query: Record<string, string> = Object.fromEntries(
    Object.entries(single).filter(
      ([name, value]) =>
        value !== "all" &&
        !(name === "species" && value === DEFAULT_SPECIES) &&
        !(name === "sort" && value === DEFAULT_SORT),
    ),
  );
  if (sortDir !== DEFAULT_SORT_DIR[filters.sort]) query.dir = sortDir;
  if (needs.length > 0) query.needs = needs.join(",");
  return Object.keys(query).length === 0
    ? "/animals"
    : { pathname: "/animals", query };
}
