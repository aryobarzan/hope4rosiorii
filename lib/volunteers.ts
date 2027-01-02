// Data access for the team. Pages call getVolunteers(), never the array, so
// swapping the dummy data for a CMS later only changes this file (the same
// pattern as lib/animals.ts).
//
// Text in [square brackets] is a placeholder for real content from the team.
export type Volunteer = {
  id: number;
  name: string;
  // What they do in the team, e.g. "Coordinator". Left out of the card if unset.
  role?: string;
  caption?: string;
  // Path under public/. Without one, the card shows a plain coloured blob.
  image?: string;
};

const volunteers: Volunteer[] = [
  {
    id: 1,
    name: "NADIA",
    role: "Founder, Coordinator, Adoption",
  },
  {
    id: 2,
    name: "SARA",
    image: "/images/volunteers/volunteer_sara.webp",
    caption:
      "No der Adoptioun vu mengem Hond Koa, wor et fir mech zimmlech schnell kloer dat ech zu Rosiorii hëllefe wëll! Et ass zu engem Häerzensprojet ginn!",
    role: "Founder, Coordinator, Social Media, Adoption",
  },
  {
    id: 3,
    name: "VICKY",
    role: "Social Media, Adoption",
  },
  {
    id: 4,
    name: "SALLY",
    role: "Social Media, Sponsoring",
  },
  {
    id: 5,
    name: "SONIA",
    role: "Social Media",
  },
  {
    id: 6,
    name: "LAURA",
    role: "Graphic Design",
  },
];

// Synchronous for now. It becomes async once it reads from Sanity, and the
// callers (server components) then just add `await`.
export function getVolunteers(): Volunteer[] {
  return volunteers;
}
