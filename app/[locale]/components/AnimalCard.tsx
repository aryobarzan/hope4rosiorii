import { useTranslations } from "next-intl";
import { PawPrint, Heart } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { ageLine } from "@/lib/age";
import { animalDetails } from "@/lib/animal-details";
import type { Animal } from "@/lib/animals";
import { knownSpecialNeeds } from "@/lib/special-needs";
import AnimalCardActions from "./AnimalCardActions";
import SanityImage from "./SanityImage";

const adoptedBadge = "pill text-link text-sm font-bold";

const MAX_TRAITS_ON_CARD = 2;

// One animal as a card. No "use client": it only uses useTranslations, which
// works in server and client components alike, so the dogs page (client
// filters) and the home page (server) can both render it. Render it inside a
// <ul> (the root is an <li>).
//
// `eager` is for the first card of a list at the top of a page: its photo is
// the page's main image, so it should not load lazily. Only that one, or the
// photos compete with each other (see SanityImage).
export default function AnimalCard({
  animal,
  eager = false,
}: {
  animal: Animal;
  eager?: boolean;
}) {
  const t = useTranslations("DogsPage");
  const tAnimal = useTranslations("Animal");
  const tAge = useTranslations("Age");

  const adopted = animal.status === "adopted";
  const photo = animal.gallery?.[0];
  const age = ageLine(animal, tAge);
  const details = animalDetails(animal, tAnimal, {
    maxTraits: MAX_TRAITS_ON_CARD,
  });
  // Only a hint that this animal has special needs; the details are on its
  // page. Adopted animals do not show it.
  const hasSpecialNeeds =
    !adopted && knownSpecialNeeds(animal.specialNeeds).length > 0;

  return (
    <li className="animal-card group" data-adopted={adopted}>
      {/* Media-first source order with aspect-square + object-cover so the
          photo fills the top edge-to-edge without distortion or CLS. Without
          a photo the coloured placeholder stays. */}
      <div
        className={`relative grid aspect-square w-full shrink-0 place-items-center overflow-hidden rounded-t-4xl ${photo || !adopted ? "bg-pale" : "bg-link"}`}
      >
        {photo?.url ? (
          <Link
            href={{ pathname: `/animals/${animal.slug}` }}
            className="absolute inset-0"
            // Same destination as the "Learn more" button below, so keep this
            // one out of the tab order and the accessibility tree: it is only
            // a bigger click target for mouse and touch users.
            tabIndex={-1}
            aria-hidden="true"
          >
            <SanityImage
              src={photo.url}
              alt={photo.alt ?? ""}
              // 1 column on phones, 2 on tablets, ~300px in the desktop grid
              // beside the filter sidebar.
              sizes="(max-width: 639px) calc(100vw - 2rem), (max-width: 1023px) calc(50vw - 2rem), 320px"
              hotspot={photo.hotspot}
              eager={eager}
              className={`object-cover ${adopted ? "" : "motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105"}`}
            />
          </Link>
        ) : (
          <PawPrint
            aria-hidden="true"
            className={`size-1/4 ${adopted ? "text-white/75" : "text-brand"}`}
          />
        )}
        {adopted && (
          <p className={`${adoptedBadge} absolute top-3 inset-s-3 shadow-sm`}>
            {t("card.adopted")}
          </p>
        )}
      </div>

      <div className="flex flex-1 flex-col items-start gap-2 p-5 sm:p-6">
        <p className="font-heading text-3xl leading-tight wrap-anywhere">
          {animal.name}
        </p>

        {age && <p className="text-lg font-bold">{age}</p>}

        {details && (
          <p className={adopted ? "text-ink" : "text-muted"}>{details}</p>
        )}

        {/* Not a link, so it has no hover or pressed state and does not look
            like the clickable filter chips. */}
        {hasSpecialNeeds && (
          <p className="pill bg-pale text-sm text-ink font-bold">
            <Heart aria-hidden="true" className="size-4 shrink-0" />
            {t("card.specialNeeds")}
          </p>
        )}

        {/* mt-auto: an automatic top margin takes all the free space in this
            flex column, which pushes the button to the card's bottom edge
            (cards in a row are equally tall), even with varying content. */}
        {!adopted && animal.slug && (
          <div className="mt-auto w-full pt-3">
            <AnimalCardActions slug={animal.slug} name={animal.name ?? ""} />
          </div>
        )}
      </div>
    </li>
  );
}
