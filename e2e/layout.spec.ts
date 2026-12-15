import { expect, test } from "@playwright/test";
import { locales, pages } from "./pages";

// WCAG 1.4.10 (Reflow): at 320px wide, the narrowest phones or a desktop
// browser zoomed to 400%, a page must not scroll sideways. Usually a long word
// in one language is to blame, so every language is checked.
test.describe("on a 320px wide screen", () => {
  test.use({ viewport: { width: 320, height: 640 } });

  for (const locale of locales) {
    test(`no page scrolls sideways in ${locale}`, async ({ page }) => {
      for (const [name, path] of pages) {
        await page.goto(`/${locale}${path}`);
        await page.waitForLoadState("networkidle");
        const overflow = await page.evaluate(
          () =>
            document.documentElement.scrollWidth -
            document.documentElement.clientWidth,
        );
        expect.soft(overflow, `${name} page`).toBeLessThanOrEqual(0);

        // A section with `overflow-hidden` (the home page's hero) cuts a long
        // word off instead of scrolling, so measure the heading text itself
        const cutOff = await page.locator("h1, h2, h3").evaluateAll((headings) =>
          headings
            .filter((heading) => {
              const text = document.createRange();
              text.selectNodeContents(heading);
              return (
                text.getBoundingClientRect().right >
                document.documentElement.clientWidth
              );
            })
            .map((heading) => heading.textContent),
        );
        expect.soft(cutOff, `${name} page: headings cut off`).toEqual([]);
      }
    });
  }
});

// Windows high contrast replaces our colours with the system's. What is
// selected must still look different from what is not.
test.describe("in high contrast mode", () => {
  test.use({ contextOptions: { forcedColors: "active" } });

  const background = (element: Element) =>
    getComputedStyle(element).backgroundColor;

  test("the chosen donation amount stands out", async ({ page }) => {
    await page.goto("/en/donate");
    const amounts = page.locator('label:has(input[name$="-preset"])');

    const chosen = await amounts
      .filter({ has: page.locator("input:checked") })
      .evaluate(background);
    const other = await amounts
      .filter({ has: page.locator("input:not(:checked)") })
      .first()
      .evaluate(background);

    expect(chosen).not.toBe(other);
    // Without this the browser paints a box over the highlight, behind the
    // text, and the amount cannot be read (see `forced-selected`)
    await expect(
      amounts.filter({ has: page.locator("input:checked") }),
    ).toHaveCSS("forced-color-adjust", "none");
  });

  test("the chosen filter stands out", async ({ page }) => {
    await page.goto("/en/animals");
    const markers = page.locator("aside nav").first().locator("a > span:first-child");

    // "All" is chosen to begin with
    const chosen = await markers.nth(0).evaluate(background);
    const other = await markers.nth(1).evaluate(background);

    expect(chosen).not.toBe(other);
  });
});
