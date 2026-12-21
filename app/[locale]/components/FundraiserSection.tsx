import { HandCoins } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getFundraisers } from "@/lib/fundraisers";
import FundraiserCard from "./FundraiserCard";
import SectionHeading from "./SectionHeading";

// The home page's single highlighted GoFundMe fundraiser (getFundraisers sorts
// featured first, then newest). Left out entirely when none are active.
export default async function FundraiserSection() {
  const locale = await getLocale();
  const [fundraiser] = await getFundraisers(locale);

  if (!fundraiser) return null;

  const t = await getTranslations("HomePage.fundraiser");

  return (
    <section className="page-container page-section tight-section section-stack">
      <SectionHeading heading={t("heading")} />
      <ul className="flex flex-col gap-4">
        <FundraiserCard fundraiser={fundraiser} />
      </ul>
      <Link
        href={{ pathname: "/donate" }}
        className="outlined-button font-bold self-start"
      >
        <HandCoins aria-hidden="true" className="size-5" />
        {t("viewAll")}
      </Link>
    </section>
  );
}
