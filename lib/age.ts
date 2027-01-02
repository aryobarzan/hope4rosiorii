import type { useTranslations } from "next-intl";
import { ageBand } from "@/lib/animal-filters";
import type { Animal } from "@/lib/animals";

export type BirthDate = {
  year: number | null;
  month: number | null;
  day: number | null;
};

// Comparable YYYY-MM-DD key from the `estimatedBirth` object or the legacy
// ISO `estimatedBirthDate` string. Only the year is required. Unknown parts use
// the middle of the known period, so the error is the same in both directions:
// the 15th without a day (±15 days), 1 July without a month (±6 months). A day
// without a month means nothing and is ignored.
export function birthDateKey(
  birth: BirthDate | null | undefined,
  legacyDate: string | null | undefined,
): string | null {
  if (birth?.year != null) {
    const y = String(birth.year).padStart(4, "0");
    if (birth.month == null) return `${y}-07-01`;
    const m = String(birth.month).padStart(2, "0");
    const d = String(birth.day ?? 15).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }
  return legacyDate ?? null;
}

// Months between the estimated birth date and now, rounded down, never negative.
// Accepts either the `{year, month, day}` object or a legacy ISO date string.
export function monthsSince(
  date: BirthDate | string | null | undefined,
  now: Date,
): number | null {
  const iso =
    typeof date === "string" || date == null ? date : birthDateKey(date, null);
  if (!iso) return null;
  const born = new Date(iso);
  if (Number.isNaN(born.getTime())) return null;
  const months =
    (now.getUTCFullYear() - born.getUTCFullYear()) * 12 +
    (now.getUTCMonth() - born.getUTCMonth()) -
    (now.getUTCDate() < born.getUTCDate() ? 1 : 0);
  return Math.max(0, months);
}

// Turns an age in months into the unit and count the `Age` messages expect.
// Under a year shows months (at least 1), otherwise whole years, rounded.
export function ageParts(months: number): {
  unit: "months" | "years";
  count: number;
} {
  if (months < 12) return { unit: "months", count: Math.max(1, months) };
  return { unit: "years", count: Math.round(months / 12) };
}

// What `useTranslations("Age")` and `await getTranslations("Age")` both return,
// as far as ageLine needs.
type AgeKey = Parameters<ReturnType<typeof useTranslations<"Age">>>[0];
type Translate = (key: AgeKey, values?: { count: number }) => string;

// "Puppy / Young dog · ca. 5 months": the stage name (which depends on the
// species) and the approximate age. Null when the age is unknown; without a
// species there is no stage, so only the age is shown.
export function ageLine(
  animal: Pick<Animal, "species" | "ageMonths">,
  tAge: Translate,
): string | null {
  if (animal.ageMonths == null) return null;
  const { unit, count } = ageParts(animal.ageMonths);
  const age = tAge(unit, { count });
  if (!animal.species) return age;
  const stage = tAge(
    `stage.${animal.species}.${ageBand(animal.species, animal.ageMonths)}`,
  );
  return `${stage} · ${age}`;
}
