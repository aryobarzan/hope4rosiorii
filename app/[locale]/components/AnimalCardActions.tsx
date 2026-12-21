"use client";

import { useId, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ChevronDown, CircleQuestionMark, PawPrint } from "lucide-react";
import { Link } from "@/i18n/navigation";

// Material 3 Expressive filled split button (Small tier, 44px tall):
// - Leading link: "Learn more" (no icon), pill outer-left corner (22px),
//   4px inner-right corner.
// - 2px gap (gap-0.5).
// - Trailing toggle: 44×44px, 4px inner-left / 22px outer-right at rest,
//   morphing to a full circle (22px all around) with the chevron rotated 180°
//   while open.
//
// Uses native popover="auto" with CSS Anchor Positioning (see
// .animal-actions-menu in globals.css) for top-layer rendering, outside-click
// light dismiss, Escape + focus restoration, and automatic edge flipping.
export default function AnimalCardActions({
  slug,
  name,
}: {
  slug: string;
  name: string;
}) {
  const t = useTranslations("DogsPage.card");
  const tAnimalPage = useTranslations("AnimalPage");
  const [open, setOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLUListElement>(null);
  const listId = useId();

  const moreActionsLabel = t("moreActions", { name });

  return (
    <div
      ref={container}
      className="split-button"
      // Tabbing out of the open popover closes it
      onBlur={(event) => {
        if (
          open &&
          !container.current?.contains(event.relatedTarget as Node | null)
        ) {
          popoverRef.current?.hidePopover();
        }
      }}
    >
      <Link
        href={{ pathname: `/animals/${slug}` }}
        className="split-button-main"
      >
        <span>
          {t("learnMore")}
          {name && (
            <span className="sr-only"> {t("learnMoreContext", { name })}</span>
          )}
        </span>
      </Link>

      {/* No aria-haspopup="menu": Modern Web Guidance reserves it for true ARIA
          menus with arrow-key navigation; this reveals plain links for Tab. */}
      <button
        type="button"
        popoverTarget={listId}
        aria-expanded={open}
        aria-controls={listId}
        aria-label={moreActionsLabel}
        title={moreActionsLabel}
        className="split-button-toggle"
      >
        <ChevronDown
          aria-hidden="true"
          className="split-button-chevron size-5 shrink-0"
        />
      </button>

      {/* Placed directly after its trigger to keep the implicit anchor without
          an automatic aria-details link. No role="menu" / role="menuitem"
          (plain links navigated with Tab), and no `flex` utility here since it
          would override the browser's `display: none` while closed. Sync `open`
          from onToggle so it tracks light dismiss and Escape too. */}
      <ul
        ref={popoverRef}
        id={listId}
        popover="auto"
        onToggle={(event) =>
          setOpen((event.nativeEvent as ToggleEvent).newState === "open")
        }
        className="animal-actions-menu"
      >
        <li>
          <Link
            href={{ pathname: "/adopt", query: { dog: slug } }}
            className="animal-actions-item"
            onClick={() => popoverRef.current?.hidePopover()}
          >
            <PawPrint
              aria-hidden="true"
              className="size-4 shrink-0 text-link"
            />
            <span>{tAnimalPage("adopt", { name })}</span>
          </Link>
        </li>
        <li>
          <Link
            href={{ pathname: "/contact", query: { dog: slug } }}
            className="animal-actions-item"
            onClick={() => popoverRef.current?.hidePopover()}
          >
            <CircleQuestionMark
              aria-hidden="true"
              className="size-4 shrink-0 text-link"
            />
            <span>{tAnimalPage("ask", { name })}</span>
          </Link>
        </li>
      </ul>
    </div>
  );
}
