import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { getSiteSettings } from "@/lib/site-settings";
import SanityImage from "./SanityImage";

const frameClass =
  "relative picture-placeholder blob-frame aspect-square w-full max-w-80 lg:max-w-96";

// Fallback for the <Suspense> in the home page: same outer box and blob size,
// so the layout does not shift when the real image streams in.
export function HeroImageSkeleton() {
  return (
    <div aria-hidden="true" className="hero-aside">
      <div className={frameClass} />
    </div>
  );
}

// Home page hero photo from siteSettings.heroImage, falling back to the local
// public/images/header.webp until editors upload one in Sanity Studio.
export default async function HeroImage() {
  const [{ heroImage }, t] = await Promise.all([
    getSiteSettings(),
    getTranslations("HomePage"),
  ]);
  const fallbackAlt = t("heroImageAlt");

  return (
    <div className="hero-aside">
      <div className={frameClass}>
        {heroImage?.url ? (
          <SanityImage
            src={heroImage.url}
            alt={heroImage.alt?.trim() || fallbackAlt}
            sizes="(min-width: 1024px) 384px, (min-width: 768px) 320px, min(90vw, 320px)"
            hotspot={heroImage.hotspot}
            eager
          />
        ) : (
          // unoptimized: local fallback asset, keep under Hobby's image-transformation limit
          <Image
            src="/images/header.webp"
            alt={fallbackAlt}
            fill
            sizes="(min-width: 1024px) 384px, (min-width: 768px) 320px, min(90vw, 320px)"
            unoptimized
            loading="eager"
            fetchPriority="high"
            className="object-cover"
          />
        )}
      </div>
    </div>
  );
}
