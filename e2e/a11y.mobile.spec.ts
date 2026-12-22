import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { pages } from "./pages";

// The same axe scan as a11y.spec.ts, on a phone-sized screen. Small screens
// show different things (the menu button, the filter button), and so can
// have their own problems. Two languages are enough here: the layout does not
// depend on the language, and the full matrix runs on desktop.
const addresses = [
  ...(["lb", "en"] as const).flatMap((locale) =>
    pages.map(([name, path]) => [`${name} (${locale})`, `/${locale}${path}`] as const),
  ),
  // The filter button with a choice made looks different (filled)
  ["animals with filters chosen", "/en/animals?size=small&age=young"] as const,
];

for (const [name, address] of addresses) {
  test(`${name} has no accessibility violations on a phone`, async ({ page }) => {
    await page.goto(address);
    await page.waitForLoadState("networkidle");

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();

    const report = results.violations.map((violation) => ({
      rule: violation.id,
      help: violation.help,
      elements: violation.nodes.map((node) => {
        const data = node.any[0]?.data;
        return {
          target: node.target.join(" "),
          colours:
            violation.id === "color-contrast"
              ? `${data?.fgColor} on ${data?.bgColor} = ${data?.contrastRatio}`
              : undefined,
        };
      }),
    }));
    expect(report).toEqual([]);
  });
}

// The mobile menu is closed in the scans above; its links and button have to
// pass as well once it is open.
test("the open mobile menu has no accessibility violations", async ({ page }) => {
  await page.goto("/en");
  await page.getByRole("button", { name: "Menu", exact: true }).click();
  await expect(
    page.getByRole("navigation", { name: "Main navigation" }),
  ).toBeVisible();

  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();

  expect(results.violations.map((violation) => violation.id)).toEqual([]);
});

// The open panel would cover whatever has the focus in the page below it
test("the mobile menu closes when the focus moves on into the page", async ({
  page,
}) => {
  await page.goto("/en");
  const menu = page.getByRole("button", { name: "Menu", exact: true });
  await menu.click();
  await expect(menu).toHaveAttribute("aria-expanded", "true");

  // Within the header it stays open
  await page.getByRole("button", { name: /^Language: / }).focus();
  await expect(menu).toHaveAttribute("aria-expanded", "true");

  await page.keyboard.press("Tab");
  await expect(page.locator("main :focus")).toHaveCount(1);
  await expect(menu).toHaveAttribute("aria-expanded", "false");
});

// Same for the language list.
test("the open language list has no accessibility violations", async ({ page }) => {
  await page.goto("/en");
  await page.getByRole("button", { name: /^Language: / }).click();
  await expect(
    page.getByRole("link", { name: "Deutsch", exact: true }),
  ).toBeVisible();

  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();

  expect(results.violations.map((violation) => violation.id)).toEqual([]);
});

// Same for the filter sheet: it is closed in the scans above.
test("the open filter sheet has no accessibility violations", async ({ page }) => {
  await page.goto("/en/animals?size=small&needs=blind");
  await page.getByRole("button", { name: /^Filters/ }).click();
  await expect(page.getByRole("dialog", { name: "Filters", exact: true })).toBeVisible();

  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();

  expect(results.violations.map((violation) => violation.id)).toEqual([]);
});
