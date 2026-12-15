import { expect, test } from "@playwright/test";
import en from "../messages/en.json";

// The animals come from the team's CMS, so these tests do not rely on any
// particular animal. They check the wiring: what a click does to the address,
// what is marked as selected, and that the list and its messages agree. Which
// animals match which filter is covered by the unit tests.
const filter = en.DogsPage.filter;
const age = en.Age;

test.describe("animal filters (large screens: sidebar of links)", () => {
  const sizeRow = (page: import("@playwright/test").Page) =>
    page.getByRole("navigation", { name: filter.sizeLabel, exact: true });
  const ageRow = (page: import("@playwright/test").Page) =>
    page.getByRole("navigation", { name: filter.ageLabel, exact: true });
  const cards = (page: import("@playwright/test").Page) =>
    page.locator(".dog-grid > li");

  test("clicking a size puts it in the address and marks it as selected", async ({
    page,
  }) => {
    await page.goto("/en/animals");
    const small = sizeRow(page).getByRole("link", { name: filter.size.small, exact: true });

    await small.click();

    await expect(page).toHaveURL(/\/en\/animals\?size=small$/);
    await expect(small).toHaveAttribute("aria-current", "true");
    await expect(
      sizeRow(page).getByRole("link", { name: filter.all, exact: true }),
    ).not.toHaveAttribute("aria-current", "true");
  });

  test("the result is announced to screen readers", async ({ page }) => {
    await page.goto("/en/animals");
    const status = page.getByRole("main").getByRole("status");

    await sizeRow(page).getByRole("link", { name: filter.size.small, exact: true }).click();

    await expect(status).toContainText(`${filter.sizeLabel}: ${filter.size.small}`);
    // "No animals found" or "3 animals found", in agreement with the list
    const count = await cards(page).count();
    await expect(status).toHaveText(
      count === 0 ? /^No animals found/ : new RegExp(`^${count} animals? found`),
    );
  });

  test("size and age combine, and 'All' takes one back off", async ({ page }) => {
    await page.goto("/en/animals");

    // Wait for each navigation to finish before the next click: each link's
    // address is built from the filters that are active when it is rendered
    await sizeRow(page).getByRole("link", { name: filter.size.medium, exact: true }).click();
    await expect(page).toHaveURL(/\/en\/animals\?size=medium$/);
    await ageRow(page).getByRole("link", { name: age.stage.matureAdult, exact: true }).click();
    await expect(page).toHaveURL(/\/en\/animals\?size=medium&age=matureAdult$/);

    await sizeRow(page).getByRole("link", { name: filter.all, exact: true }).click();
    await expect(page).toHaveURL(/\/en\/animals\?age=matureAdult$/);

    await ageRow(page).getByRole("link", { name: filter.all, exact: true }).click();
    await expect(page).toHaveURL(/\/en\/animals$/);
  });

  test("one species is always chosen, and each has its own age stages", async ({
    page,
  }) => {
    await page.goto("/en/animals");
    const species = page.getByRole("navigation", { name: filter.label, exact: true });
    // Only runs where both species exist in the CMS
    test.skip((await species.count()) === 0, "needs both dogs and cats");

    await expect(species.getByRole("link", { name: filter.all, exact: true })).toHaveCount(0);
    await expect(species.getByRole("link", { name: filter.dog, exact: true })).toHaveAttribute("aria-current", "true");
    await expect(ageRow(page).getByRole("link", { name: age.stage.puppy, exact: true })).toBeVisible();

    await species.getByRole("link", { name: filter.cat, exact: true }).click();
    await expect(page).toHaveURL(/\/en\/animals\?species=cat$/);
    await expect(ageRow(page).getByRole("link", { name: age.stage.kitten, exact: true })).toBeVisible();
    await expect(ageRow(page).getByRole("link", { name: age.stage.puppy, exact: true })).toHaveCount(0);
  });

  test("a shared address opens with its filters already applied", async ({
    page,
  }) => {
    await page.goto("/en/animals?size=large&age=youngAdult");

    await expect(
      sizeRow(page).getByRole("link", { name: filter.size.large, exact: true }),
    ).toHaveAttribute("aria-current", "true");
    await expect(
      ageRow(page).getByRole("link", { name: age.stage.youngAdult, exact: true }),
    ).toHaveAttribute("aria-current", "true");
  });

  test("an unknown filter value in the address is ignored", async ({ page }) => {
    await page.goto("/en/animals?size=huge&age=ancient");

    await expect(
      sizeRow(page).getByRole("link", { name: filter.all, exact: true }),
    ).toHaveAttribute("aria-current", "true");
    await expect(
      ageRow(page).getByRole("link", { name: filter.all, exact: true }),
    ).toHaveAttribute("aria-current", "true");
  });

  test("filtering never adds animals, and an empty result says so", async ({
    page,
  }) => {
    await page.goto("/en/animals");
    await expect(cards(page).first()).toBeVisible();
    const all = await cards(page).count();

    for (const size of ["small", "medium", "large"] as const) {
      await page.goto(`/en/animals?size=${size}`);
      await expect(
        sizeRow(page).getByRole("link", { name: filter.size[size], exact: true }),
      ).toHaveAttribute("aria-current", "true");

      const shown = await cards(page).count();
      expect(shown).toBeLessThanOrEqual(all);
      // The message shows exactly when there is nothing to show
      await expect(page.getByText(en.DogsPage.noMatch)).toHaveCount(
        shown === 0 ? 1 : 0,
      );
    }
  });
});

// The needs on offer depend on the animals in the CMS, so these tests use
// addresses (which show a chosen need whether or not an animal has it) instead
// of clicking options that may not exist.
test.describe("special needs filter (large screens)", () => {
  const blind = en.Animal.specialNeeds.blind;
  const chips = (page: import("@playwright/test").Page) =>
    page.getByRole("list", { name: filter.active, exact: true });

  test("a shared address shows the chosen need as a chip and ticks the box", async ({
    page,
  }) => {
    await page.goto("/en/animals?needs=blind");

    await expect(chips(page)).toContainText(blind);
    const sidebar = page.getByRole("complementary", { name: filter.title });
    await expect(
      sidebar.getByRole("checkbox", { name: filter.needsAny, exact: true }),
    ).toBeChecked();
    // Specific needs are chosen, so the list is open with the need ticked
    await expect(
      sidebar.getByRole("checkbox", { name: blind, exact: true }),
    ).toBeChecked();
  });

  test("removing the chip clears the need from the address", async ({ page }) => {
    await page.goto("/en/animals?needs=blind");

    await chips(page)
      .getByRole("link", { name: `Remove filter: ${blind}` })
      .click();

    await expect(page).toHaveURL(/\/en\/animals$/);
  });

  test("'any special need' shows as a chip, and 'Clear all' removes it", async ({
    page,
  }) => {
    await page.goto("/en/animals?needs=any");
    await expect(chips(page)).toContainText(filter.needsAny);

    await chips(page).getByRole("link", { name: filter.clearAll, exact: true }).click();

    await expect(page).toHaveURL(/\/en\/animals$/);
  });

  test("unknown needs in the address are ignored", async ({ page }) => {
    await page.goto("/en/animals?needs=flying");
    await expect(chips(page)).toHaveCount(0);
  });
});

test.describe("gender filter (large screens)", () => {
  // Like the needs, the gender group only shows when the CMS has both genders,
  // or when the address already names one, so the test uses an address.
  test("a shared address marks the gender, shows a chip, and the chip removes it", async ({
    page,
  }) => {
    await page.goto("/en/animals?gender=female");

    const group = page.getByRole("navigation", { name: filter.genderLabel, exact: true });
    await expect(
      group.getByRole("link", { name: en.Animal.gender.female, exact: true }),
    ).toHaveAttribute("aria-current", "true");

    await page
      .getByRole("list", { name: filter.active, exact: true })
      .getByRole("link", { name: `Remove filter: ${filter.genderLabel}: ${en.Animal.gender.female}` })
      .click();

    await expect(page).toHaveURL(/\/en\/animals$/);
  });

  test("an unknown gender in the address is ignored", async ({ page }) => {
    await page.goto("/en/animals?gender=robot");
    await expect(
      page.getByRole("list", { name: filter.active, exact: true }),
    ).toHaveCount(0);
  });
});
