"use client";

import { useTranslations } from "next-intl";
import { LayoutGrid, List } from "lucide-react";

export type AnimalView = "grid" | "list";

// Material 3 Expressive connected button group, matching DonationPicker.tsx:
// - Unselected: tonal fill (bg-pale), 2px gap, 8px inner corners (rounded-lg),
//   22px outer corners (half of the 44px touch target).
// - Selected: bg-ink pill with 22px radius on every corner.
// Explicit pixel radii rather than rounded-full keep CSS border-radius
// transitions smooth and prevent adjacent 8px corners from being crushed.
// Styled from aria-pressed so visual and accessible state cannot diverge.
const buttonBase =
  "grid min-h-11 min-w-11 cursor-pointer place-items-center bg-pale px-3.5 text-ink select-none " +
  "transition-colors duration-200 motion-safe:transition-[color,background-color,border-color,border-radius] " +
  "aria-pressed:rounded-[22px] aria-pressed:bg-ink aria-pressed:text-white " +
  "aria-[pressed=false]:hover:bg-[color-mix(in_srgb,var(--color-pale),var(--color-ink)_8%)] " +
  "aria-[pressed=false]:active:bg-[color-mix(in_srgb,var(--color-pale),var(--color-ink)_16%)] " +
  "aria-pressed:active:bg-[color-mix(in_srgb,var(--color-ink),white_20%)] " +
  "forced-colors:border-2 forced-colors:border-[ButtonText] forced-colors:aria-pressed:forced-selected " +
  "focus-visible:relative focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

const options = [
  {
    value: "grid",
    Icon: LayoutGrid,
    unselectedCorners: "rounded-l-[22px] rounded-r-lg",
  },
  {
    value: "list",
    Icon: List,
    unselectedCorners: "rounded-l-lg rounded-r-[22px]",
  },
] as const;

export default function ViewToggle({
  value,
  onChange,
  className = "",
}: {
  value: AnimalView;
  onChange: (value: AnimalView) => void;
  className?: string;
}) {
  const t = useTranslations("DogsPage.view");

  return (
    <div
      role="group"
      aria-label={t("label")}
      className={`inline-grid auto-cols-fr grid-flow-col gap-0.5 ${className}`}
    >
      {options.map(({ value: option, Icon, unselectedCorners }) => {
        const selected = value === option;
        const label = t(option);
        return (
          <button
            key={option}
            type="button"
            aria-pressed={selected}
            aria-label={label}
            title={label}
            onClick={() => onChange(option)}
            className={`${buttonBase} ${selected ? "" : unselectedCorners}`}
          >
            <Icon aria-hidden="true" className="size-5 shrink-0" />
          </button>
        );
      })}
    </div>
  );
}
