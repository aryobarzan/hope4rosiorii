import type { Metadata } from "next";
import { Suspense } from "react";
import { Heart } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { adoptable, getAnimals, happyEndings } from "@/lib/animals";
import { noFilters } from "@/lib/animal-filters";
import SanityImage from "../components/SanityImage";
import { AnimalList, FilteredAnimalList } from "./AnimalList";

const MAX_TEASER_PHOTOS = 3;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("DogsPage.metadata");
  return { title: t("title"), description: t("description") };
}

export default async function Dogs() {
  const t = await getTranslations("DogsPage");
  const locale = await getLocale();
  const allAnimals = await getAnimals(locale);
  // Adopted animals live on the Happy Endings page
  const animals = adoptable(allAnimals);
  const teaserPhotos = happyEndings(allAnimals)
    .map((animal) => ({
      id: animal._id,
      photo: animal.adoptedPhotos?.[0] ?? animal.gallery?.[0],
    }))
    .filter(
      (
        entry,
      ): entry is {
        id: string;
        photo: NonNullable<typeof entry.photo> & { url: string };
      } => Boolean(entry.photo?.url),
    )
    .slice(0, MAX_TEASER_PHOTOS);

  return (
    <div className="page-container page-section section-stack">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-5xl">{t("heading")}</h1>
        <p>{t("description")}</p>
      </div>
      <Suspense fallback={<AnimalList animals={animals} filters={noFilters} />}>
        <FilteredAnimalList animals={animals} />
      </Suspense>
      <div className="flex flex-col gap-5 rounded-4xl bg-card p-(--card-padding) text-ink md:flex-row md:items-center">
        {teaserPhotos.length > 0 && (
          <div aria-hidden="true" className="flex shrink-0 -space-x-4">
            {teaserPhotos.map(({ id, photo }) => (
              <div
                key={id}
                className="picture-placeholder relative size-16 overflow-hidden rounded-full ring-4 ring-card sm:size-20"
              >
                <SanityImage
                  src={photo.url}
                  alt=""
                  sizes="80px"
                  hotspot={photo.hotspot}
                />
              </div>
            ))}
          </div>
        )}
        <div className="flex flex-col gap-1">
          <h2 className="font-heading text-2xl">{t("happyEndings.title")}</h2>
          <p>{t("happyEndings.body")}</p>
        </div>
        <Link
          href="/happy-endings"
          className="outlined-button shrink-0 font-bold md:ml-auto"
        >
          <Heart aria-hidden="true" className="size-5" />
          {t("happyEndings.cta")}
        </Link>
      </div>
      <div className="flex flex-col md:flex-row md:items-center gap-4 bg-pale text-ink rounded-4xl p-(--card-padding)">
        <div className="flex flex-col gap-1">
          <h2 className="font-heading text-2xl">{t("help.title")}</h2>
          <p>{t("help.body")}</p>
        </div>
        <Link
          href="/adopt"
          className="filled-button filled-button-ink font-bold ml-auto shrink-0"
        >
          {t("help.cta")}
        </Link>
      </div>
    </div>
  );
}
