import { getLocale, getTranslations } from "next-intl/server";
import { getFundraisers } from "@/lib/fundraisers";
import FundraiserCard from "../components/FundraiserCard";
import SectionHeading from "../components/SectionHeading";

// All active GoFundMe fundraisers shown on the donate page. Left out entirely
// when none are active.
export default async function FundraisersSection() {
  const locale = await getLocale();
  const fundraisers = await getFundraisers(locale);

  if (fundraisers.length === 0) return null;

  const t = await getTranslations("DonatePage.fundraisers");

  return (
    <section className="page-container page-section tight-section section-stack">
      <SectionHeading heading={t("heading")} />
      <p>{t("intro")}</p>
      <ul className="flex flex-col gap-4">
        {fundraisers.map((fundraiser) => (
          <FundraiserCard key={fundraiser._id} fundraiser={fundraiser} />
        ))}
      </ul>
    </section>
  );
}
