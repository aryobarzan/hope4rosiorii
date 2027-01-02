import type { Metadata } from "next";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { getVolunteers } from "@/lib/volunteers";
import VolunteerPhoto from "../components/VolunteerPhoto";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("AboutPage");
  return { title: t("metadata.title"), description: t("metadata.description") };
}

export default function About() {
  const t = useTranslations("AboutPage");
  const volunteers = getVolunteers();
  // Lists of paragraphs, so the team's text can grow or shrink in the message
  // files alone. `t.raw` because `t()` only returns strings, not arrays.
  const origins = t.raw("origins") as string[];
  const work = t.raw("work") as string[];

  return (
    <div className="flex flex-col w-full">
      {/* Stacked on small screens; text left and picture right from md */}
      <section className="page-container page-section flex flex-col gap-8 md:flex-row md:items-center">
        <div className="flex flex-col gap-4 md:flex-1">
          <h1 className="font-heading text-5xl">{t("heading")}</h1>

          {origins.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        {/* shrink-0 keeps it from being squashed by the text column. `fill`
            + object-cover crops the landscape photo to the square blob.
            unoptimized: a small local webp already sized for this slot, so it
            does not use up Hobby's image-transformation limit (same as the
            footer logo). It is the page's main picture, so it loads eagerly. */}
        <div className="blob-frame relative aspect-square w-full max-w-xs shrink-0 self-center bg-pale md:w-80">
          <Image
            src="/images/header.webp"
            alt={t("imageAlt")}
            fill
            sizes="320px"
            className="object-cover"
            unoptimized
            loading="eager"
          />
        </div>
      </section>

      {/* max-w-prose: full-width lines would be too long to read comfortably */}
      <section className="page-container page-section flex flex-col gap-4">
        <h2 className="font-heading text-5xl">{t("headingWork")}</h2>
        <p className="max-w-prose text-xl font-bold">{t("workLead")}</p>
        {work.map((paragraph) => (
          <p key={paragraph} className="max-w-prose">
            {paragraph}
          </p>
        ))}
      </section>

      {/* Full-bleed band: colour on the outer element, container inside */}
      <section className="w-full bg-pale">
        <div className="page-container page-section section-stack">
          <h2 className="font-heading text-5xl">{t("headingVolunteers")}</h2>
          <ul className="volunteer-grid">
            {volunteers.map((volunteer) => (
              <li key={volunteer.id} className="volunteer-card">
                <VolunteerPhoto
                  image={volunteer.image}
                  className="size-32 self-center"
                />
                <p className="text-center text-2xl font-bold">
                  {volunteer.name}
                </p>
                {volunteer.role && (
                  <p className="text-center font-body font-bold text-link">
                    {volunteer.role}
                  </p>
                )}
                {volunteer.caption && (
                  <p className="font-body">{volunteer.caption}</p>
                )}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
