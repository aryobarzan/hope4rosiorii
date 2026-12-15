// Data access for sponsors. Components call getSponsors, never the Sanity
// client. Tagged "sponsor" for the revalidation webhook
// (app/api/revalidate/route.ts).
import { cacheLife, cacheTag } from "next/cache";
import { client } from "@/lib/sanity/client";
import type { SPONSORS_QUERY_RESULT } from "@/sanity.types";
import { SPONSORS_QUERY } from "@/lib/sanity/queries";

export type Sponsor = SPONSORS_QUERY_RESULT[number];

export async function getSponsors(locale: string): Promise<Sponsor[]> {
  "use cache";
  cacheTag("sponsor");
  cacheLife("max");
  return client.fetch<SPONSORS_QUERY_RESULT>(SPONSORS_QUERY, { locale });
}
