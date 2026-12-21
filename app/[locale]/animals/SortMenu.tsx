"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { Link } from "@/i18n/navigation";
import {
  DEFAULT_SORT,
  DEFAULT_SORT_DIR,
  SORTS,
  type Filters,
  filtersHref,
  withSort,
} from "@/lib/animal-filters";

// A disclosure dropdown (like LanguageSwitcher and AddToCalendar): the icon
// button shows or hides a list of links, so sorting lives in the URL, works
// without JavaScript once open, and stays shareable. Clicking the already-
// selected option flips its direction (ascending ↔ descending). Matches the
// Material 3 Expressive toggle icon button (Small tier): round at rest
// (22px radius on the 44px button), square when selected or open (12px), and
// 8px while pressed. Explicit pixel radii keep the border-radius morph smooth.
// Kept separate from ViewToggle because sort opens a choice rather than
// toggling a mutually exclusive layout mode.
export default function SortMenu({ filters }: { filters: Filters }) {
  const t = useTranslations("DogsPage.sort");
  const [open, setOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const listId = useId();
  const isCustomSort =
    filters.sort !== DEFAULT_SORT ||
    filters.sortDir !== DEFAULT_SORT_DIR[DEFAULT_SORT];
  const currentLabel = t(`${filters.sort}.${filters.sortDir}`);
  const buttonLabel = t("buttonLabel", { option: currentLabel });

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (!container.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div
      ref={container}
      className="relative"
      // Tabbing out of the dropdown closes it
      onBlur={(event) => {
        if (!container.current?.contains(event.relatedTarget as Node | null)) {
          setOpen(false);
        }
      }}
    >
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={buttonLabel}
        title={buttonLabel}
        onClick={() => setOpen((value) => !value)}
        className={`grid size-11 cursor-pointer place-items-center transition-colors duration-200 motion-safe:transition-[color,background-color,border-color,border-radius] active:rounded-lg forced-colors:border-2 forced-colors:border-[ButtonText] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
          isCustomSort || open
            ? "rounded-xl bg-ink text-white hover:bg-[color-mix(in_srgb,var(--color-ink),white_15%)] active:bg-[color-mix(in_srgb,var(--color-ink),white_25%)] forced-colors:forced-selected"
            : "rounded-[22px] bg-pale text-ink hover:bg-[color-mix(in_srgb,var(--color-pale),var(--color-ink)_8%)] active:bg-[color-mix(in_srgb,var(--color-pale),var(--color-ink)_16%)]"
        }`}
      >
        <ArrowUpDown aria-hidden="true" className="size-5 shrink-0" />
      </button>
      {open && (
        <ul
          id={listId}
          className="absolute right-0 top-full z-10 mt-2 flex w-max max-w-[calc(100vw-2rem)] flex-col rounded-2xl bg-card p-1 shadow-lg"
        >
          {SORTS.map((option) => {
            const selected = filters.sort === option;
            const shownDir = selected
              ? filters.sortDir
              : DEFAULT_SORT_DIR[option];
            const DirIcon = shownDir === "asc" ? ArrowUp : ArrowDown;
            return (
              <li key={option}>
                <Link
                  href={filtersHref(withSort(filters, option))}
                  scroll={false}
                  aria-current={selected ? "true" : undefined}
                  onClick={() => {
                    setOpen(false);
                    button.current?.focus();
                  }}
                  className="flex min-h-11 items-center justify-between gap-4 rounded-xl px-4 text-ink hover:bg-pale active:bg-[color-mix(in_srgb,var(--color-pale),black_12%)] aria-[current]:font-bold focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ink"
                >
                  <span>
                    {t(`${option}.${shownDir}`)}
                    {selected && (
                      <span className="sr-only"> ({t("reverseHint")})</span>
                    )}
                  </span>
                  {selected && (
                    <DirIcon aria-hidden="true" className="size-4 shrink-0" />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
