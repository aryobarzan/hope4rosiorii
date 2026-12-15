"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Check, ChevronDown } from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

// Native names are shown in the open list, short codes while it is closed
const languages: Record<(typeof routing.locales)[number], string> = {
  lb: "Lëtzebuergesch",
  en: "English",
  fr: "Français",
  de: "Deutsch",
};

// A disclosure dropdown, like AddToCalendar: the button shows or hides a list
// of links. Not a <select>: on a closed <select>, one arrow key press already
// picks the next option, so keyboard users were sent to another page before
// they could choose (WCAG 3.2.2).
export default function LanguageSwitcher() {
  const t = useTranslations("Nav");
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      // close the language switcher when the user taps outside it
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
        onClick={() => setOpen((value) => !value)}
        className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border-2 border-pale bg-card px-4 font-bold text-ink transition-colors hover:border-button focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
      >
        {/* Read out as "Language: en (English)". The visible code is part of
            the name, as WCAG 2.5.3 (Label in Name) asks. */}
        <span className="sr-only">{t("language")}: </span>
        <span className="uppercase">{locale}</span>
        <span className="sr-only"> ({languages[locale]})</span>
        <ChevronDown
          aria-hidden="true"
          className={`size-4 motion-safe:transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <LanguageList
          id={listId}
          onChoose={() => {
            setOpen(false);
            // For choosing the current language: the link disappears but the
            // page stays, so keep the keyboard user's place. Another language
            // replaces the whole page, this button included; the next Tab then
            // goes to the first link or field in the page content.
            button.current?.focus();
          }}
        />
      )}
    </div>
  );
}

// A component of its own because of useSearchParams: during prerendering that
// hook needs a <Suspense> boundary, and the header is part of every static
// page. The list only exists once it has been opened in the browser, so the
// hook never runs while prerendering and the header stays static.
function LanguageList({ id, onChoose }: { id: string; onChoose: () => void }) {
  const locale = useLocale();
  const pathname = usePathname();
  // Keep the query: the animal filters and the ?dog= of the two forms live there
  const query = useSearchParams().toString();
  const href = query ? `${pathname}?${query}` : pathname;

  return (
    <ul
      id={id}
      className="absolute right-0 top-full z-10 mt-2 flex w-max min-w-full flex-col rounded-2xl bg-card p-1 shadow-lg"
    >
      {routing.locales.map((code) => (
        <li key={code}>
          <Link
            href={href}
            locale={code}
            lang={code}
            // The same page in another language is not a new step in the history
            replace
            aria-current={code === locale ? "true" : undefined}
            onClick={onChoose}
            className="flex min-h-11 items-center justify-between gap-4 rounded-xl px-4 text-ink hover:bg-pale active:bg-[color-mix(in_srgb,var(--color-pale),black_12%)] aria-[current]:font-bold focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ink"
          >
            {languages[code]}
            {code === locale && (
              <Check aria-hidden="true" className="size-4 shrink-0" />
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}
