// Data access for animals (dogs and cats). Pages and components only call
// these functions, never the Sanity client.
//
// Cached with `use cache` and tagged "animal". The Sanity webhook
// (app/api/revalidate/route.ts) calls revalidateTag with the changed
// document's type, so editors see changes without a deploy.
import { cacheLife, cacheTag } from "next/cache";
import { birthDateKey, monthsSince } from "@/lib/age";
import { client } from "@/lib/sanity/client";
import type { ANIMALS_QUERY_RESULT } from "@/sanity.types";
import { ANIMALS_QUERY } from "@/lib/sanity/queries";

// An animal as the query returns it, plus the fields computed in getAnimals.
// Add any new computed field here too (see the note at the bottom of the file).
// `[number]` indexes the array type like `array[0]` does at runtime: it gives
// the type of one element, not the array.
export type Animal = ANIMALS_QUERY_RESULT[number] & {
  ageMonths: number | null;
};

export async function getAnimals(locale: string): Promise<Animal[]> {
  // Server-side cache shared by all visitors, keyed by the arguments
  // (one entry per locale). Sanity is only queried on a cache miss.
  "use cache";
  // Label for on-demand invalidation: the Sanity webhook calls
  // revalidateTag("animal"), which marks every locale's entry as outdated.
  cacheTag("animal");
  // Time-based fallback if no webhook fires. `days`, not `max`: the age is
  // computed below and frozen into the cache, so it must refresh over time.
  cacheLife("days");

  const animals = await client.fetch<ANIMALS_QUERY_RESULT>(ANIMALS_QUERY, { locale });
  const now = new Date();
  return animals.map((animal) => ({
    ...animal,
    // Age is derived from estimatedBirth (falling back to legacy
    // estimatedBirthDate), never stored as text.
    ageMonths: monthsSince(
      birthDateKey(animal.estimatedBirth, animal.estimatedBirthDate),
      now,
    ),
  }));
}

export async function getAnimal(slug: string, locale: string) {
  const animals = await getAnimals(locale);
  return animals.find((animal) => animal.slug === slug);
}

// Animals waiting for a family: everything that is not adopted (pending ones
// stay here until the adoption is final).
export function adoptable(animals: Animal[]): Animal[] {
  return animals.filter((animal) => animal.status !== "adopted");
}

// Happy endings: adopted animals, most recent adoption first. An animal
// without `adoptedDate` (the editor has not filled it in) sorts as if it left
// on its arrival date, so it still appears, just further down. ISO dates
// compare correctly as plain strings.
export function happyEndings(animals: Animal[]): Animal[] {
  const when = (a: Animal) => a.adoptedDate ?? a.arrivalDate ?? "";
  return animals
    .filter((animal) => animal.status === "adopted")
    .toSorted((a, b) => when(b).localeCompare(when(a)));
}

// The animal the home page highlights in its hero. One definition, so the
// hero and the featured row agree on which animal is already on screen.
export function getHighlightedAnimal(animals: Animal[]): Animal | undefined {
  return animals[0];
}

// Alternative approach, kept for reference: infer the type from the function.
//
//   export async function getAnimals(locale: string) {
//     // ... same body, no return type annotation
//   }
//   export type Animal = Awaited<ReturnType<typeof getAnimals>>[number];
//
// Why we don't use it: `Animal` always matches the function's real output
// with nothing to keep in sync, but the signature says nothing about what it
// returns and the type is harder to read. Spelled out as above, the signature
// documents itself and a mistake in the `.map` is reported inside
// getAnimals. The cost is that a new computed field must be added to
// `Animal` by hand. Fields coming from the query flow through automatically
// once sanity.types.ts is regenerated.
