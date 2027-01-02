import { describe, expect, it } from "vitest";
import { ageLine, ageParts, birthDateKey, monthsSince } from "./age";

// Dates are UTC midnight, matching how monthsSince reads them
const at = (iso: string) => new Date(`${iso}T00:00:00Z`);

describe("monthsSince", () => {
  it("returns null when there is no birth date", () => {
    expect(monthsSince(null, at("2026-10-21"))).toBeNull();
  });

  it("counts whole months, rounded down", () => {
    expect(monthsSince("2025-10-21", at("2026-10-21"))).toBe(12);
    expect(monthsSince("2025-10-21", at("2026-10-20"))).toBe(11);
    expect(monthsSince("2025-10-21", at("2026-11-20"))).toBe(12);
  });

  it("does not count a month before its day of the month is reached", () => {
    // 31 January to 28 February is not a full month yet
    expect(monthsSince("2026-01-31", at("2026-02-28"))).toBe(0);
  });

  it("is never negative for a birth date in the future", () => {
    expect(monthsSince("2027-01-01", at("2026-10-21"))).toBe(0);
  });

  it("accepts a year/month/optional-day object and uses the 15th when day is missing", () => {
    expect(
      monthsSince({ year: 2025, month: 10, day: 21 }, at("2026-10-21")),
    ).toBe(12);
    expect(
      monthsSince({ year: 2025, month: 10, day: null }, at("2026-10-14")),
    ).toBe(11);
    expect(
      monthsSince({ year: 2025, month: 10, day: null }, at("2026-10-15")),
    ).toBe(12);
  });

  it("uses the middle of the year when only the year is known", () => {
    const yearOnly = { year: 2020, month: null, day: null };
    expect(monthsSince(yearOnly, at("2026-06-30"))).toBe(71);
    expect(monthsSince(yearOnly, at("2026-07-01"))).toBe(72);
    // Early in the birth year, the assumed date is still ahead
    expect(monthsSince({ ...yearOnly, year: 2026 }, at("2026-02-01"))).toBe(0);
    expect(
      monthsSince({ year: null, month: 5, day: null }, at("2026-10-15")),
    ).toBeNull();
  });
});

describe("birthDateKey", () => {
  it("prefers estimatedBirth over legacy estimatedBirthDate and pads segments", () => {
    expect(
      birthDateKey({ year: 2026, month: 3, day: 5 }, "2024-01-01"),
    ).toBe("2026-03-05");
    expect(
      birthDateKey({ year: 2026, month: 3, day: null }, "2024-01-01"),
    ).toBe("2026-03-15");
  });

  it("needs only the year, and ignores a day without a month", () => {
    expect(
      birthDateKey({ year: 2026, month: null, day: null }, "2024-01-01"),
    ).toBe("2026-07-01");
    expect(birthDateKey({ year: 2026, month: null, day: 20 }, null)).toBe(
      "2026-07-01",
    );
  });

  it("falls back to legacy estimatedBirthDate when estimatedBirth or its year is missing", () => {
    expect(birthDateKey(null, "2024-01-01")).toBe("2024-01-01");
    expect(
      birthDateKey({ year: null, month: 3, day: null }, "2024-01-01"),
    ).toBe("2024-01-01");
    expect(birthDateKey(null, null)).toBeNull();
  });
});

describe("ageParts", () => {
  it("shows months under a year, at least 1", () => {
    expect(ageParts(0)).toEqual({ unit: "months", count: 1 });
    expect(ageParts(1)).toEqual({ unit: "months", count: 1 });
    expect(ageParts(11)).toEqual({ unit: "months", count: 11 });
  });

  it("switches to years at 12 months and rounds to whole years", () => {
    expect(ageParts(12)).toEqual({ unit: "years", count: 1 });
    expect(ageParts(17)).toEqual({ unit: "years", count: 1 });
    expect(ageParts(18)).toEqual({ unit: "years", count: 2 });
    expect(ageParts(60)).toEqual({ unit: "years", count: 5 });
  });
});

describe("ageLine", () => {
  // Echoes the key and count, so the test checks what is asked for, not wording
  const t = (key: string, values?: { count: number }) =>
    values ? `${key}(${values.count})` : key;

  it("puts the stage before the approximate age", () => {
    expect(ageLine({ species: "dog", ageMonths: 5 }, t)).toBe(
      "stage.dog.young · months(5)",
    );
    expect(ageLine({ species: "cat", ageMonths: 200 }, t)).toBe(
      "stage.cat.senior · years(17)",
    );
  });

  it("shows only the age without a species, and nothing without an age", () => {
    expect(ageLine({ species: null, ageMonths: 5 }, t)).toBe("months(5)");
    expect(ageLine({ species: "dog", ageMonths: null }, t)).toBeNull();
  });
});
