import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";

type Section = {
  title: string;
  paragraphs?: string[];
  items?: string[];
};

// Reuses the page's own title and intro, so there are no extra messages.
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("PrivacyPage");
  return { title: t("title"), description: t("intro") };
}

// The policy lives in the message files as an ordered array of sections, so
// adding or reordering a section only touches the JSON, not this component.
// `t.raw` is needed because `t()` only returns strings, not arrays.
export default function PrivacyPolicy() {
  const t = useTranslations("PrivacyPage");
  const sections = t.raw("sections") as Section[];

  return (
    <div className="page-container page-section flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        {/* One size down below 360px, where "Datenschutzerklärung" is wider
            than the screen at 3xl */}
        <h1 className="font-heading text-2xl min-[22.5rem]:text-3xl">
          {t("title")}
        </h1>
        <p className="text-muted">{t("intro")}</p>
      </div>

      {sections.map((section) => (
        <section key={section.title} className="flex flex-col gap-3">
          <h2 className="font-heading text-2xl">{section.title}</h2>
          {section.paragraphs?.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          {section.items && (
            <ul className="flex list-disc flex-col gap-2 pl-6">
              {section.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </div>
  );
}
