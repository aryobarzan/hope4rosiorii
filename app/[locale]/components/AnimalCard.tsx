import { useTranslations } from "next-intl";
import { PawPrint, Cat, Dog, Heart } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { ageLine } from "@/lib/age";
import { animalDetails } from "@/lib/animal-details";
import type { Animal } from "@/lib/animals";
import { knownSpecialNeeds } from "@/lib/special-needs";
import SanityImage from "./SanityImage";

const adoptedBadge = "pill text-link text-lg font-bold";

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
  // Only a hint that this animal has special needs; the details are on its
  // page. Adopted animals do not show it.
  const hasSpecialNeeds =
    !adopted && knownSpecialNeeds(animal.specialNeeds).length > 0;

  return (
    <li className="dog-card" data-adopted={adopted}>
      {adopted && <p className={adoptedBadge}>{t("card.adopted")}</p>}
      <p className="font-heading text-4xl">{animal.name}</p>

      {/* Fills the card up to 18rem and stays square. A fixed w-72 overflowed
          cards narrower than 288px (e.g. on phones). Without a photo the
          coloured placeholder stays. */}
      <div
        className={`relative picture-placeholder blob-frame aspect-square w-full max-w-72 ${photo || !adopted ? `` : `bg-link`}`}
      >
        {photo?.url && (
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
              // 288px is the frame's max-w-72
              sizes="min(90vw, 288px)"
              hotspot={photo.hotspot}
              eager={eager}
            />
          </Link>
        )}
      </div>
      {age && (
        <p className="text-balance text-center text-xl font-bold">{age}</p>
      )}
      {/* The card's align-items: center centres this paragraph's box, not
          the text inside it. text-center centres each wrapped line, and
          text-balance evens out the line lengths, so a wrap does not
          leave one long line and a single orphaned word. */}
      <p className="text-balance text-center text-lg font-semibold">
        {animalDetails(animal, tAnimal, { maxTraits: MAX_TRAITS_ON_CARD })}
      </p>

      {/* Not a link, so it has no hover or pressed state and does not look
          like the clickable filter chips. */}
      {hasSpecialNeeds && (
        <p className="pill bg-pale text-ink font-bold">
          <Heart aria-hidden="true" className="size-4" />
          {t("card.specialNeeds")}
        </p>
      )}

      {/* mt-auto: an automatic top margin takes all the free space in this
          flex column, which pushes the button to the card's bottom edge
          (cards in a row are equally tall), even without a description. */}
      {!adopted && (
        <div className="mt-auto flex w-full flex-col gap-1">
          <Link
            href={{ pathname: `/animals/${animal.slug}` }}
            className="filled-button px-4 font-bold"
          >
            {animal.species === "dog" ? (
              <Dog aria-hidden="true" className="size-5 shrink-0" />
            ) : animal.species === "cat" ? (
              <Cat aria-hidden="true" className="size-5 shrink-0" />
            ) : (
              <PawPrint aria-hidden="true" className="size-5 shrink-0" />
            )}

            <span>
              {t("card.learnMore")}
              {animal.name && (
                <span className="sr-only">
                  {" "}
                  {t("card.learnMoreContext", { name: animal.name })}
                </span>
              )}
            </span>
          </Link>
        </div>
      )}
    </li>
  );
}
