// Data access for the siteSettings singleton. Components call getSiteSettings,
// never the Sanity client. Tagged "siteSettings" for the revalidation webhook
// (app/api/revalidate/route.ts).
import { cacheLife, cacheTag } from "next/cache";
import { client } from "@/lib/sanity/client";
import type {
  IMPACT_EXAMPLES_QUERY_RESULT,
  SITE_SETTINGS_QUERY_RESULT,
} from "@/sanity.types";
import {
  IMPACT_EXAMPLES_QUERY,
  SITE_SETTINGS_QUERY,
} from "@/lib/sanity/queries";

// Used until the editors fill in the Site settings document, and for any
// field they leave empty.
const SETTINGS_DEFAULTS = {
  contactEmail: "hope4rosiorii@gmail.com",
  instagramUrl: "https://www.instagram.com/hope4rosiorii/",
  facebookUrl: "https://www.facebook.com/profile.php?id=61567775880000",
  tiktokUrl: "https://www.tiktok.com/@hope4rosiorii",
  bank: {
    iban: "LU96 0030 7235 0218 1000",
    bic: "BGLLLULL",
    accountName: "HOPE 4 ROSIORII",
  },
};

export async function getSiteSettings() {
  "use cache";
  cacheTag("siteSettings");
  cacheLife("max");

  const s = await client.fetch<SITE_SETTINGS_QUERY_RESULT>(SITE_SETTINGS_QUERY);
  const d = SETTINGS_DEFAULTS;
  return {
    contactEmail: s?.contactEmail ?? d.contactEmail,
    heroImage: s?.heroImage?.url ? s.heroImage : null,
    instagramUrl: s?.socialLinks?.instagram ?? d.instagramUrl,
    facebookUrl: s?.socialLinks?.facebook ?? d.facebookUrl,
    tiktokUrl: s?.socialLinks?.tiktok ?? d.tiktokUrl,
    bank: {
      iban: s?.bank?.iban ?? d.bank.iban,
      bic: s?.bank?.bic ?? d.bank.bic,
      accountName: s?.bank?.accountName ?? d.bank.accountName,
    },
  };
}

// What a gift covers, with amounts (€) confirmed by the team. Shown until the
// editors fill in the list in Site settings, which then replaces all of these.
// The wording is in the messages, under DonatePage.impact.examples.
export const DEFAULT_IMPACT_EXAMPLES = [
  { key: "rabies", amount: 8 },
  { key: "puppyPads", amount: 10 },
  { key: "vaccination", amount: 15 },
  { key: "foodMonth", amount: 25 },
  { key: "vetCrate", amount: 50 },
  { key: "spay", amount: 70 },
  { key: "foodYear", amount: 250 },
] as const;

// Empty when the editors have not added any examples.
export async function getImpactExamples(locale: string) {
  "use cache";
  cacheTag("siteSettings");
  cacheLife("max");

  return (
    (await client.fetch<IMPACT_EXAMPLES_QUERY_RESULT>(IMPACT_EXAMPLES_QUERY, {
      locale,
    })) ?? []
  );
}
