import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { PawPrint } from "lucide-react";
import { Link } from "@/i18n/navigation";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("AdoptionInfoPage.metadata");
  return { title: t("title"), description: t("description") };
}

export default function AdoptionInfoPage() {
  const t = useTranslations("AdoptionInfoPage");

  return (
    <div className="page-container page-section flex flex-col gap-10">
      <div className="flex flex-col gap-2">
        {/* The Luxembourgish title is one long word. Its message has a soft hyphen
            (\u00AD), which only shows where the word has to break to fit. */}
        <h1 className="font-heading text-5xl">{t("title")}</h1>
        <p className="max-w-prose text-muted">{t("intro")}</p>
      </div>

      <section
        id="steps"
        aria-labelledby="steps-heading"
        className="prominent-box flex flex-col gap-3"
      >
        <h2 id="steps-heading" className="font-heading text-3xl">
          {t("steps.heading")}
        </h2>
        <p className="max-w-prose">{t("steps.body")}</p>
      </section>

      <section
        id="important"
        aria-labelledby="important-heading"
        className="prominent-box flex flex-col gap-3"
      >
        <h2 id="important-heading" className="font-heading text-3xl">
          {t("important.heading")}
        </h2>
        <p className="max-w-prose">{t("important.body")}</p>
      </section>

      <Link href="/adopt" className="filled-button self-start font-bold">
        <PawPrint aria-hidden="true" className="size-5" />
        {t("cta")}
      </Link>
    </div>
  );
}
