import Image from "next/image";
import type { Volunteer } from "@/lib/volunteers";

// The volunteer's photo in a blob frame, or a plain coloured blob while there
// is none. The caller sets the size through className. The alt text is empty because the name always follows the photo.
//
// unoptimized: a small local webp, so it does not use up Hobby's
// image-transformation limit (same as the other local pictures).
export default function VolunteerPhoto({
  image,
  className,
}: {
  image: Volunteer["image"];
  className: string;
}) {
  return (
    <div
      className={`picture-placeholder blob-frame relative shrink-0 ${className}`}
    >
      {image && (
        <Image
          src={image}
          alt=""
          fill
          sizes="128px"
          className="object-cover"
          unoptimized
        />
      )}
    </div>
  );
}
