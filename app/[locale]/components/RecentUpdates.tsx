import { HandCoins } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getUpdates } from "@/lib/updates";
import SectionHeading from "./SectionHeading";
import UpdateRow from "./UpdateRow";

const MAX_UPDATES = 2;

// The newest donation updates for the home page. getUpdates already returns
// them newest first. Left out entirely when there are no updates yet.
export default async function RecentUpdates() {
  const locale = await getLocale();
  const updates = (await getUpdates(locale)).slice(0, MAX_UPDATES);

  if (updates.length === 0) return null;

  const t = await getTranslations("HomePage.donations");

  return (
    <section className="page-container page-section tight-section section-stack">
      <SectionHeading heading={t("heading")} />
      <ul className="flex flex-col gap-4">
        {updates.map((update) => (
          <UpdateRow key={update._id} update={update} />
        ))}
      </ul>
      <Link
        href={{ pathname: "/donate" }}
        className="filled-button font-bold self-start"
      >
        <HandCoins aria-hidden="true" className="size-5" />
        {t("donate")}
      </Link>
    </section>
  );
}
