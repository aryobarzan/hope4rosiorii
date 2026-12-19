"use client";

import { useId, useState } from "react";
import { useFormatter, useTranslations } from "next-intl";
import { Check, CircleAlert, HandCoins, Repeat } from "lucide-react";

type Frequency = "once" | "monthly";

const presets = [10, 25, 50, 100] as const;
const defaultPreset = 25;
const minAmount = 1;

// PayPal hosted donate buttons, one per frequency (recurring donations need
// their own button). There is no monthly button yet, so monthly stays disabled.
const hostedButtonIds: Record<Frequency, string | null> = {
  once: "R6U4C2SSZWUUG",
  monthly: null,
};

// Accepts "40", "40.5", "40,50" (comma is the decimal separator in lb/fr/de).
// A regex rather than Number(): Number("1e3") and Number("0x10") are valid
// numbers, but not something a donor means to type.
function parseAmount(raw: string): number | null {
  const value = raw.trim().replace(",", ".");
  if (!/^\d+(\.\d{1,2})?$/.test(value)) return null;
  const amount = Number(value);
  return amount >= minAmount ? amount : null;
}

// Material 3 Expressive connected button group base:
// - Unselected: tonal fill (bg-pale), 2px gap, 8px inner corners (rounded-lg),
//   outer corners set to half the button height (22px for 44px frequency
//   buttons, 28px for 56px preset buttons).
// - Selected: bg-ink pill with the half-height radius on every corner.
// Use explicit pixel radii rather than rounded-full: Tailwind v4 compiles
// rounded-full to ~3.4e38px, which makes CSS corner-radius scaling crush
// adjacent 8px corners to 0px and breaks smooth border-radius transitions.
// Hover darkens slightly with color-mix (same pattern as .filled-button).
// forced-colors restores a border since system themes drop tonal backgrounds.
const connectedChoiceBase =
  "flex cursor-pointer items-center justify-center bg-pale text-center font-bold text-ink select-none " +
  "transition-colors duration-200 motion-safe:transition-[color,background-color,border-color,border-radius] " +
  "has-checked:bg-ink has-checked:text-white " +
  "not-has-checked:hover:bg-[color-mix(in_srgb,var(--color-pale),var(--color-ink)_8%)] " +
  "not-has-checked:active:bg-[color-mix(in_srgb,var(--color-pale),var(--color-ink)_16%)] " +
  "has-checked:active:bg-[color-mix(in_srgb,var(--color-ink),white_20%)] " +
  "forced-colors:border-2 forced-colors:border-[ButtonText] forced-colors:has-checked:forced-selected " +
  "has-focus-visible:relative has-focus-visible:z-10 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink";

const frequencyChoiceClass = `${connectedChoiceBase} min-h-11 gap-1.5 px-4 sm:px-6`;
const frequencyCornerClasses = [
  "rounded-l-[22px] rounded-r-lg",
  "rounded-l-lg rounded-r-[22px]",
] as const;

// On mobile the preset group wraps to 2x2, so each item rounds only its outer
// corner; from `sm` up it sits in one row (left, middle, middle, right).
const choiceClass = `${connectedChoiceBase} min-h-14 gap-1.5 px-3 text-xl`;
const presetCornerClasses = [
  "rounded-tl-[28px] rounded-tr-lg rounded-bl-lg rounded-br-lg sm:rounded-l-[28px] sm:rounded-r-lg",
  "rounded-tl-lg rounded-tr-[28px] rounded-bl-lg rounded-br-lg sm:rounded-lg",
  "rounded-tl-lg rounded-tr-lg rounded-bl-[28px] rounded-br-lg sm:rounded-lg",
  "rounded-tl-lg rounded-tr-lg rounded-bl-lg rounded-br-[28px] sm:rounded-l-lg sm:rounded-r-[28px]",
] as const;

export default function DonationPicker() {
  const t = useTranslations("DonatePage.picker");
  const format = useFormatter();
  const id = useId();

  const [frequency, setFrequency] = useState<Frequency>("once");
  const [preset, setPreset] = useState<number | null>(defaultPreset);
  const [custom, setCustom] = useState("");

  // A typed amount wins over the selected preset; picking a preset clears it.
  const customAmount = parseAmount(custom);
  const customInvalid = custom.trim() !== "" && customAmount === null;
  const amount = custom.trim() !== "" ? customAmount : preset;

  // Only the number goes through Intl; where the € sits comes from the
  // translations ("€10" in English, "10 €" in the other languages). This
  // component also renders in the browser, and `style: "currency"` can give a
  // different pattern there than on the server (Luxembourgish: Node says
  // "10 €", Chromium says "€10"), which makes React fail to hydrate.
  const formatAmount = (value: number) =>
    t("amount", {
      value: format.number(value, {
        minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
        maximumFractionDigits: 2,
      }),
    });

  const hostedButtonId = hostedButtonIds[frequency];
  const canSubmit = amount !== null && hostedButtonId !== null;

  return (
    // Posts to PayPal's hosted donate page, like the embed code PayPal gives
    // out. The amount is sent along, but PayPal may ignore it for hosted
    // buttons; that is still to be confirmed.
    <form
      action="https://www.paypal.com/donate"
      method="post"
      target="_top"
      className="form-box gap-4 lg:max-w-none lg:flex-1"
    >
      <h2 className="font-heading text-4xl">{t("heading")}</h2>

      <fieldset>
        <legend className="sr-only">{t("frequencyLabel")}</legend>
        <div className="inline-grid max-w-full auto-cols-fr grid-flow-col gap-0.5">
          {(["once", "monthly"] as const).map((value, index) => {
            const isSelected = frequency === value;
            return (
              <label
                key={value}
                className={`${frequencyChoiceClass} ${isSelected ? "rounded-[22px]" : frequencyCornerClasses[index]}`}
              >
                <input
                  type="radio"
                  name={`${id}-frequency`}
                  value={value}
                  checked={isSelected}
                  onChange={() => setFrequency(value)}
                  className="sr-only"
                />
                {value === "once" ? (
                  <HandCoins aria-hidden="true" className="size-5 shrink-0" />
                ) : (
                  <Repeat aria-hidden="true" className="size-5 shrink-0" />
                )}
                <span>{t(value)}</span>
              </label>
            );
          })}
        </div>
        {hostedButtonIds[frequency] === null && (
          <p role="status" className="mt-2 text-sm text-muted">
            {t("monthlyUnavailable")}
          </p>
        )}
      </fieldset>

      <fieldset>
        <legend className="sr-only">{t("presetsLabel")}</legend>
        <div className="grid grid-cols-2 gap-0.5 sm:grid-cols-4">
          {presets.map((value, index) => {
            const isSelected = preset === value && custom.trim() === "";
            return (
              <label
                key={value}
                className={`${choiceClass} ${isSelected ? "rounded-[28px]" : (presetCornerClasses[index] ?? "rounded-lg")}`}
              >
                <input
                  type="radio"
                  name={`${id}-preset`}
                  value={value}
                  checked={isSelected}
                  onChange={() => {
                    setPreset(value);
                    setCustom("");
                  }}
                  className="sr-only"
                />
                {isSelected && (
                  <Check aria-hidden="true" className="size-5 shrink-0" />
                )}
                <span>{formatAmount(value)}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="flex flex-col gap-2">
        <label htmlFor={`${id}-custom`} className="form-label">
          {t("amountLabel")}
        </label>
        <input
          id={`${id}-custom`}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          placeholder={t("amountPlaceholder")}
          value={custom}
          onChange={(e) => {
            setCustom(e.target.value);
            setPreset(null);
          }}
          aria-invalid={customInvalid}
          aria-describedby={customInvalid ? `${id}-custom-error` : undefined}
          className="input-field w-full sm:w-64"
        />
        {customInvalid && (
          <p
            id={`${id}-custom-error`}
            role="alert"
            className="form-field-error flex items-start gap-1"
          >
            <CircleAlert aria-hidden="true" className="mt-px size-4 shrink-0" />
            {t("invalidAmount", { min: formatAmount(minAmount) })}
          </p>
        )}
      </div>

      {canSubmit && (
        <>
          <input type="hidden" name="hosted_button_id" value={hostedButtonId} />
          <input type="hidden" name="amount" value={amount} />
          <input type="hidden" name="currency_code" value="EUR" />
        </>
      )}

      <button
        type="submit"
        disabled={!canSubmit}
        className="filled-button min-h-14 w-full text-xl font-bold"
      >
        {amount !== null
          ? t("donate", { amount: formatAmount(amount) })
          : t("donateNoAmount")}
      </button>

      <p className="text-center text-sm text-muted">{t("paypalNote")}</p>
    </form>
  );
}
