import { useTranslations } from "next-intl";
import { ChevronRight, Heart, PawPrint } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { ageLine } from "@/lib/age";
import { animalDetails } from "@/lib/animal-details";
import type { Animal } from "@/lib/animals";
import { knownSpecialNeeds } from "@/lib/special-needs";
import SanityImage from "../components/SanityImage";

const MAX_TRAITS_IN_LIST = 2;

// One animal as a Material 3 Expressive segmented list row (outer corners
// 16px, inner corners 4px; see .dog-list / .dog-list-item in globals.css).
// Render inside <ul className="dog-list">.
export default function AnimalListItem({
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
  const details = animalDetails(animal, tAnimal, { maxTraits: MAX_TRAITS_IN_LIST });
  const hasSpecialNeeds =
    !adopted && knownSpecialNeeds(animal.specialNeeds).length > 0;

  const content = (
    <>
      {/* min-w-0 lets the text column shrink inside flex so long words wrap
          instead of overflowing narrow phone screens. */}
      <div className="flex min-w-0 flex-1 items-center gap-4">
        <div
          className={`relative picture-placeholder blob-frame grid aspect-square w-16 shrink-0 place-items-center sm:w-20 ${photo || !adopted ? "" : "bg-link"}`}
        >
          {photo?.url ? (
            <SanityImage
              src={photo.url}
              alt={photo.alt ?? ""}
              sizes="80px"
              hotspot={photo.hotspot}
              eager={eager}
            />
          ) : (
            <PawPrint aria-hidden="true" className="size-1/3 text-brand" />
          )}
        </div>
        <div className="flex min-w-0 flex-col gap-0.5 wrap-anywhere">
          {adopted && (
            <p className="pill self-start text-sm text-link">
              {t("card.adopted")}
            </p>
          )}
          <p className="font-heading text-2xl leading-tight sm:text-3xl">
            {animal.name}
          </p>
          {age && <p className="text-sm font-bold sm:text-base">{age}</p>}
          {details && (
            <p className="dog-list-item-muted text-sm sm:text-base">{details}</p>
          )}
          {hasSpecialNeeds && (
            <p className="pill mt-1 self-start bg-pale text-sm text-ink">
              <Heart aria-hidden="true" className="size-4 shrink-0" />
              {t("card.specialNeeds")}
            </p>
          )}
        </div>
      </div>
      {!adopted && (
        <ChevronRight
          aria-hidden="true"
          className="dog-list-item-muted size-5 shrink-0"
        />
      )}
    </>
  );

  return (
    <li>
      {adopted ? (
        <div className="dog-list-item" data-adopted={adopted}>
          {content}
        </div>
      ) : (
        <Link
          href={{ pathname: `/animals/${animal.slug}` }}
          className="dog-list-item"
          data-adopted={adopted}
        >
          {content}
        </Link>
      )}
    </li>
  );
}
