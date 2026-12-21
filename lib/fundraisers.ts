// Data access for active GoFundMe fundraisers. Components call getFundraisers,
// never the Sanity client. Tagged "fundraiser" for the revalidation webhook
// (app/api/revalidate/route.ts).
//
// Ordered featured-first, then newest, so the home page can take the first
// entry while the donate page shows the full list.
import { cacheLife, cacheTag } from "next/cache";
import { client } from "@/lib/sanity/client";
import type { FUNDRAISERS_QUERY_RESULT } from "@/sanity.types";
import { FUNDRAISERS_QUERY } from "@/lib/sanity/queries";

// TypeGen does not narrow on the query's defined(url) filter, so refine the
// type here: every Fundraiser has a URL.
export type Fundraiser = Omit<FUNDRAISERS_QUERY_RESULT[number], "url"> & {
  url: string;
};

export async function getFundraisers(locale: string): Promise<Fundraiser[]> {
  "use cache";
  cacheTag("fundraiser");
  cacheLife("max");
  const fundraisers = await client.fetch<FUNDRAISERS_QUERY_RESULT>(
    FUNDRAISERS_QUERY,
    { locale },
  );
  return fundraisers.filter((f): f is Fundraiser => f.url !== null);
}
