import { PawPrint } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getAnimals } from "@/lib/animals";
import AnimalCard from "./AnimalCard";
import SectionHeading from "./SectionHeading";

const MAX_FEATURED = 3;

// The home page's dogs section: heading, one row of animals, and a link to
// all of them. The whole section is the unit, so with nothing to show it
// renders nothing, instead of a heading and a button above an empty row.
//
// The row is the ones editors marked `featured`, or, if none are, the first
// available ones.
export default async function FeaturedAnimals() {
  const t = await getTranslations("HomePage");
  const locale = await getLocale();
  const animals = await getAnimals(locale);

  const available = animals.filter((animal) => animal.status === "available");
  const featured = available.filter((animal) => animal.featured);
  const shown = (featured.length > 0 ? featured : available).slice(
    0,
    MAX_FEATURED,
  );

  if (shown.length === 0) return null;

  return (
    <section className="page-container page-section section-stack">
      <SectionHeading heading={t("dogs.heading")} />
      <ul className="dog-grid">
        {shown.map((animal) => (
          <AnimalCard key={animal._id} animal={animal} />
        ))}
      </ul>
      <Link
        href={{ pathname: `/animals` }}
        className="outlined-button font-bold self-start"
      >
        <PawPrint aria-hidden="true" className="size-5" />

        {t("dogs.seeAll")}
      </Link>
    </section>
  );
}
