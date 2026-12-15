import { expect, test, type Page } from "@playwright/test";
import fr from "../messages/fr.json";
import lb from "../messages/lb.json";

// next-intl picks the language from the browser's Accept-Language header
test.describe("the bare address", () => {
  test.describe("with a supported browser language", () => {
    test.use({ locale: "fr-FR" });

    test("goes to that language", async ({ page }) => {
      await page.goto("/");
      await expect(page).toHaveURL(/\/fr$/);
    });
  });

  test.describe("with an unsupported browser language", () => {
    test.use({ locale: "pt-BR" });

    test("goes to the default language", async ({ page }) => {
      await page.goto("/");
      await expect(page).toHaveURL(/\/lb$/);
    });
  });
});

// proxy.ts: an unknown language code is replaced, not treated as a page
test("an unknown language code falls back to the default language", async ({
  page,
}) => {
  await page.goto("/gn/animals");
  await expect(page).toHaveURL(/\/lb\/animals$/);
});

// The switcher is a button that opens a list of links. The button's name starts
// with "Language: "; the links have the languages' own names.
function languageButton(page: Page, label: string) {
  return page.getByRole("button", { name: new RegExp(`^${label}: `) });
}

test("the language switcher keeps you on the same page", async ({ page }) => {
  await page.goto("/lb/animals");

  await languageButton(page, lb.Nav.language).click();
  await page.getByRole("link", { name: "Français", exact: true }).click();

  await expect(page).toHaveURL(/\/fr\/animals$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "fr");
  await expect(languageButton(page, fr.Nav.language)).toHaveAttribute(
    "aria-expanded",
    "false",
  );
});

// The animal filters and the chosen dog (?dog=) live in the address
test("the language switcher keeps the filters", async ({ page }) => {
  await page.goto("/lb/animals?size=small&needs=blind%2Cdeaf");

  await languageButton(page, lb.Nav.language).click();
  await page.getByRole("link", { name: "Français", exact: true }).click();

  await expect(page).toHaveURL(/\/fr\/animals\?/);
  const query = new URL(page.url()).searchParams;
  expect(query.get("size")).toBe("small");
  expect(query.get("needs")).toBe("blind,deaf");
});

test("the language switcher works with the keyboard", async ({ page }) => {
  await page.goto("/lb/about");
  const button = languageButton(page, lb.Nav.language);
  const french = page.getByRole("link", { name: "Français", exact: true });

  // Arrow keys alone must not change the page
  await button.focus();
  await page.keyboard.press("ArrowDown");
  await expect(button).toHaveAttribute("aria-expanded", "false");

  // Escape closes the list and gives the focus back
  await page.keyboard.press("Enter");
  await expect(french).toBeVisible();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Escape");
  await expect(french).toBeHidden();
  await expect(button).toBeFocused();
  await expect(page).toHaveURL(/\/lb\/about$/);

  await page.keyboard.press("Enter");
  await french.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/fr\/about$/);
});
