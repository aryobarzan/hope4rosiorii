import { Handshake } from "lucide-react";
import type { useTranslations } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { safeHttpUrl } from "@/lib/safe-url";
import { getSponsors } from "@/lib/sponsors";
import SanityImage from "../components/SanityImage";
import SectionHeading from "../components/SectionHeading";

// Support types come from the CMS, so the compiler cannot check their message
// keys (same cast as AnimalKey in lib/animal-details.ts).
type SponsorKey = Parameters<
  ReturnType<typeof useTranslations<"DonatePage.sponsors">>
>[0];

// Thanks the organisations that support the association. Left out entirely
// when there are none, instead of a heading above an empty list.
export default async function SponsorsSection() {
  const locale = await getLocale();
  const t = await getTranslations("DonatePage.sponsors");
  const sponsors = await getSponsors(locale);

  if (sponsors.length === 0) return null;

  return (
    <section className="page-container page-section section-stack">
      <SectionHeading heading={t("heading")} />
      <p>{t("intro")}</p>
      <ul className="dog-grid">
        {sponsors.map((sponsor) => {
          const href = safeHttpUrl(sponsor.url);
          return (
            <li
              key={sponsor._id}
              className="flex flex-col items-center gap-3 rounded-4xl bg-card p-(--card-padding) text-center"
            >
              {sponsor.logoUrl && (
                // Empty alt: the name is written right below the logo.
                // object-contain, because a logo must never be cropped.
                <div className="relative h-24 w-full">
                  <SanityImage
                    src={sponsor.logoUrl}
                    alt=""
                    sizes="(min-width: 40rem) 20rem, 100vw"
                    className="object-contain"
                  />
                </div>
              )}
              <h3 className="text-2xl font-bold wrap-break-word">
                {href ? (
                  // rel="sponsored" tells search engines that the link is
                  // given in return for support, as Google asks.
                  <a
                    href={href}
                    target="_blank"
                    rel="sponsored noopener"
                    className="inline-flex min-h-11 items-center text-link underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                  >
                    {sponsor.name}
                  </a>
                ) : (
                  sponsor.name
                )}
              </h3>
              {sponsor.supportTypes && sponsor.supportTypes.length > 0 && (
                <ul
                  aria-label={t("supportLabel")}
                  className="flex flex-wrap justify-center gap-2"
                >
                  {sponsor.supportTypes.map((type) => (
                    <li key={type} className="pill bg-pale">
                      {t(`supportTypes.${type}` as SponsorKey)}
                    </li>
                  ))}
                </ul>
              )}
              {sponsor.description && <p>{sponsor.description}</p>}
              {sponsor.since && (
                // Only the year: volunteers may not know the exact day. Passed
                // as text, so it is not formatted as a number ("2,025").
                <p className="text-muted">
                  {t("since", { year: sponsor.since.slice(0, 4) })}
                </p>
              )}
            </li>
          );
        })}
      </ul>
      <Link href="/contact" className="outlined-button font-bold self-start">
        <Handshake aria-hidden="true" className="size-5" />
        {t("become")}
      </Link>
    </section>
  );
}
