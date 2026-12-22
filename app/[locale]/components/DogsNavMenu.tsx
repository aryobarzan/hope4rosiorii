"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ChevronDown } from "lucide-react";
import { Link } from "@/i18n/navigation";

const DOG_FILTER_LINKS = [
  { key: "young", href: { pathname: "/animals", query: { age: "young" } } },
  {
    key: "female",
    href: { pathname: "/animals", query: { gender: "female" } },
  },
  { key: "male", href: { pathname: "/animals", query: { gender: "male" } } },
  { key: "senior", href: { pathname: "/animals", query: { age: "senior" } } },
  { key: "urgent", href: { pathname: "/animals", query: { needs: "any" } } },
] as const;

const HOVER_CLOSE_DELAY_MS = 150;
// Matches Header's single-row breakpoint (`xl` / 80rem)
const DESKTOP_QUERY = "(min-width: 80rem)";

// Split navigation link + disclosure chevron: clicking "Dogs" always opens
// /animals directly, while the chevron toggles the filtered shortcuts (and on
// desktop mouse hover opens them too, with a small close delay and zero dead
// gap so moving onto the panel never dismisses it). Uses a plain disclosure
// (not role="menu"), matching LanguageSwitcher.
export default function DogsNavMenu({
  active,
  onNavigate,
}: {
  active: boolean;
  onNavigate: () => void;
}) {
  const t = useTranslations("Nav");
  const [open, setOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const listId = useId();

  const clearCloseTimer = () => {
    if (closeTimer.current !== null) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };

  useEffect(() => {
    return () => clearCloseTimer();
  }, []);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (!container.current?.contains(event.target as Node)) {
        setOpen(false);
      }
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

  const isDesktop = () =>
    typeof window !== "undefined" && window.matchMedia(DESKTOP_QUERY).matches;

  const handlePointerEnter = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || !isDesktop()) return;
    clearCloseTimer();
    setOpen(true);
  };

  const handlePointerLeave = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || !isDesktop()) return;
    clearCloseTimer();
    closeTimer.current = setTimeout(() => setOpen(false), HOVER_CLOSE_DELAY_MS);
  };

  const handleNavigate = () => {
    clearCloseTimer();
    setOpen(false);
    onNavigate();
  };

  return (
    <div
      ref={container}
      className="relative flex flex-col xl:flex-row xl:items-center"
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onBlur={(event) => {
        if (!container.current?.contains(event.relatedTarget as Node | null)) {
          clearCloseTimer();
          setOpen(false);
        }
      }}
    >
      <div className="flex items-center">
        <Link
          href="/animals"
          aria-current={active ? "page" : undefined}
          onClick={handleNavigate}
          className="nav-link flex-1 xl:flex-none xl:pr-1"
        >
          {t("dogs")}
        </Link>
        <button
          ref={button}
          type="button"
          aria-label={t("dogsMenu.label")}
          aria-expanded={open}
          aria-controls={listId}
          onClick={() => {
            clearCloseTimer();
            setOpen((value) => !value);
          }}
          className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl text-ink hover:bg-card active:bg-blush focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink xl:w-9 xl:rounded-md xl:hover:bg-pale/60"
        >
          <ChevronDown
            aria-hidden="true"
            className={`size-4 motion-safe:transition-transform ${open ? "rotate-180" : ""}`}
          />
        </button>
      </div>

      {open && (
        // Padding (not margin) bridges the gap on desktop so the cursor stays
        // inside `container` when moving from the link onto the menu panel.
        <div className="xl:absolute xl:left-0 xl:top-full xl:z-20 xl:pt-2">
          <ul
            id={listId}
            className="flex flex-col gap-1 pl-4 pt-1 xl:w-max xl:min-w-52 xl:gap-0 xl:rounded-2xl xl:bg-card xl:p-1 xl:shadow-lg"
          >
            {DOG_FILTER_LINKS.map(({ key, href }) => (
              <li key={key}>
                <Link
                  href={href}
                  onClick={handleNavigate}
                  className="flex min-h-11 items-center rounded-xl px-4 text-ink hover:bg-card active:bg-blush focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink xl:hover:bg-pale xl:active:bg-[color-mix(in_srgb,var(--color-pale),black_12%)]"
                >
                  {t(`dogsMenu.${key}`)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
