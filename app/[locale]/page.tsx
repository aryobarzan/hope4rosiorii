import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import HighlightedAnimal, {
  HighlightedAnimalSkeleton,
} from "./components/HighlightedAnimal";
import FeaturedAnimals from "./components/FeaturedAnimals";
import HappyEndingsSection from "./components/HappyEndingsSection";
import MeetTheDogsButton from "./components/MeetTheDogsButton";
import FundraiserSection from "./components/FundraiserSection";
import LatestNewsSection from "./components/LatestNewsSection";
import NextEventSection from "./components/NextEventSection";
import NextEventSkeleton from "./components/NextEventSkeleton";
import RecentUpdates from "./components/RecentUpdates";
import SectionHeading from "./components/SectionHeading";
import { UserGroup, PawPrint, Rose } from "lucide-react";
import DecorativeIcon from "./components/DecorativeIcon";
import { Link } from "@/i18n/navigation";
import { getVolunteers } from "@/lib/volunteers";

// Brand backronym — kept in English across all locales to match the name
// "Hope 4 Rosiorii" (French "Espoir" would break the H-O-P-E initials).
const HOPE_VALUES = [
  { initial: "H", rest: "ope" },
  { initial: "O", rest: "pportunity" },
  { initial: "P", rest: "assion" },
  { initial: "E", rest: "mpathy" },
] as const;

// No title: the layout's default ("Hope 4 Rosiorii") is the right one for the
// home page, so only the description is translated.
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("HomePage.metadata");
  return { description: t("description") };
}

export default function Home() {
  const t = useTranslations("HomePage");
  const volunteers = getVolunteers();

  return (
    <div className="flex flex-col w-full">
      {/* Hero */}
      {/* isolate: created an isolated context for the stacking. As the DecorativeIcon uses -z-10 (negative),
      it would be placed behind everything. Without isolate, that would mean behind the parent page's own background. */}
      {/* relative such that teh DecorativeIcon positions against it */}
      {/* overflow-hidden: do not cause a horizontal scrollbar to be shown when the DecorativeIcon goes out of bounds. */}
      <section className="relative isolate overflow-hidden">
        <DecorativeIcon
          icon={PawPrint}
          className="-top-10 -right-10 size-64 md:size-96 -rotate-90 text-pale"
          strokeWidth={1}
        />
        <div className="page-container page-section flex flex-col gap-8 md:flex-row">
          <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-1">
              <p className="text-lg font-bold text-link">{t("eyebrow")}</p>
              <h1 className="font-heading text-6xl">
                {t.rich("heading", {
                  accent: (chunks) => (
                    // Brand pink is decorative only (2.7:1 on the page), so
                    // the word is in button pink (4.1:1, enough for text this
                    // large) and only the wavy underline keeps the brand pink
                    <span className="text-button underline decoration-wavy decoration-4 underline-offset-8 px-1 decoration-brand">
                      {chunks}
                    </span>
                  ),
                })}
              </h1>
            </div>
            <p className="font-body">{t("description")}</p>
            <Suspense>
              <MeetTheDogsButton />
            </Suspense>
          </div>

          <Suspense fallback={<HighlightedAnimalSkeleton />}>
            <HighlightedAnimal />
          </Suspense>
        </div>
      </section>
      {/* Brand values (H-O-P-E) */}
      <section
        aria-label="Hope Opportunity Passion Empathy"
        className="relative isolate w-full overflow-hidden bg-button text-white"
      >
        <div className="page-container relative py-10 md:py-14">
          {/* Anchored to the container (not the full-width band) so they stay next to the row. */}
          <DecorativeIcon
            icon={Rose}
            className="hidden md:block top-1/2 -translate-y-1/2 -left-40 size-36 -rotate-90 text-pale opacity-50"
            filled={false}
            strokeWidth={0.75}
          />
          <DecorativeIcon
            icon={Rose}
            className="hidden md:block top-1/2 -translate-y-1/2 -right-40 size-36 rotate-90 -scale-x-100 text-pale opacity-50"
            filled={false}
            strokeWidth={0.75}
          />
          <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-3 sm:gap-x-7">
            {HOPE_VALUES.map(({ initial, rest }, index) => (
              <li key={initial} className="flex items-center gap-5 sm:gap-7">
                {index > 0 && (
                  <PawPrint
                    aria-hidden="true"
                    focusable="false"
                    className="hidden size-5 shrink-0 text-blush sm:block"
                  />
                )}
                <span className="font-body text-xl font-medium tracking-wide text-white sm:text-2xl lg:text-3xl">
                  <span className="font-heading text-3xl text-pale sm:text-4xl lg:text-5xl">
                    {initial}
                  </span>
                  {rest}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>
      {/* Featured animals */}
      <Suspense>
        <FeaturedAnimals />
      </Suspense>
      {/* Happy endings: recent adoptions. Renders nothing until there are any. */}
      <Suspense>
        <HappyEndingsSection />
      </Suspense>
      {/* Featured volunteers */}
      <section className="w-full bg-pale">
        <div className="page-container page-section section-stack">
          <SectionHeading heading={t("volunteers.heading")} />
          {/* Deliberately not cards (unlike the about page): just a photo and a
              name. */}
          <ul className="flex flex-wrap justify-evenly gap-6">
            {volunteers.map((volunteer) => (
              <li
                key={volunteer.id}
                className="flex w-28 flex-col items-center gap-2"
              >
                {/* TODO: real photo (next/image, empty alt as the name follows) */}
                <div className="picture-placeholder blob-frame h-24 w-24 bg-brand" />
                <p className="text-balance text-center text-xl font-bold">
                  {volunteer.name}
                </p>
              </li>
            ))}
          </ul>
          <Link
            href={{ pathname: `/about` }}
            className="outlined-button font-bold self-start"
          >
            {<UserGroup aria-hidden="true" className="size-5" />}

            {t("volunteers.meetAll")}
          </Link>
        </div>
      </section>
      {/* Next event, latest news and donation updates. Each renders its own
          <section> and nothing at all when it has no content. */}
      <Suspense fallback={<NextEventSkeleton />}>
        <NextEventSection />
      </Suspense>
      <Suspense>
        <LatestNewsSection />
      </Suspense>
      <Suspense>
        <FundraiserSection />
      </Suspense>
      <Suspense>
        <RecentUpdates />
      </Suspense>
    </div>
  );
}
