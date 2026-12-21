import { ExternalLink, PawPrint } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Fundraiser } from "@/lib/fundraisers";
import { safeHttpUrl } from "@/lib/safe-url";
import SanityImage from "./SanityImage";

// One active GoFundMe fundraiser as a white card. Shared by the donate page
// (full list) and the home page (single highlighted campaign). No "use client"
// so the goal amount is formatted on the server and avoids client Intl
// hydration mismatches for Luxembourgish. Render inside a <ul>.
export default function FundraiserCard({
  fundraiser,
}: {
  fundraiser: Fundraiser;
}) {
  const href = safeHttpUrl(fundraiser.url);
  const t = useTranslations("FundraiserCard");
  const format = useFormatter();

  if (!href) return null;

  const animal =
    fundraiser.animal?.slug && fundraiser.animal.name
      ? { slug: fundraiser.animal.slug, name: fundraiser.animal.name }
      : null;

  return (
    <li className="flex flex-col gap-4 rounded-4xl bg-card p-(--card-padding) sm:flex-row sm:items-start sm:gap-6">
      {fundraiser.image?.url && (
        <div className="picture-placeholder blob-frame relative h-32 w-32 shrink-0 sm:h-40 sm:w-40">
          <SanityImage
            src={fundraiser.image.url}
            alt={fundraiser.image.alt ?? ""}
            sizes="(min-width: 640px) 160px, 128px"
            hotspot={fundraiser.image.hotspot}
          />
        </div>
      )}
      <div className="flex w-full min-w-0 flex-col gap-3">
        {(fundraiser.goalAmount != null || animal) && (
          <div className="flex flex-wrap items-center gap-2">
            {fundraiser.goalAmount != null && (
              <span className="pill bg-pale">
                {t("goal", {
                  amount: format.number(fundraiser.goalAmount, {
                    style: "currency",
                    currency: "EUR",
                    maximumFractionDigits: 0,
                  }),
                })}
              </span>
            )}
            {animal && (
              <Link
                href={`/animals/${animal.slug}`}
                className="pill min-h-11 bg-pale px-4 text-link underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                <PawPrint aria-hidden="true" className="size-4 shrink-0" />
                {t("forAnimal", { name: animal.name })}
              </Link>
            )}
          </div>
        )}
        <div className="flex flex-col gap-1">
          {fundraiser.title && (
            <h3 className="text-2xl font-bold wrap-break-word">
              {fundraiser.title}
            </h3>
          )}
          {fundraiser.description && <p>{fundraiser.description}</p>}
        </div>
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="filled-button font-bold self-end"
        >
          {t("cta")}
          {fundraiser.title && (
            <span className="sr-only"> — {fundraiser.title}</span>
          )}
          <span className="sr-only"> {t("opensInNewTab")}</span>
          <ExternalLink aria-hidden="true" className="size-5 shrink-0" />
        </a>
      </div>
    </li>
  );
}
