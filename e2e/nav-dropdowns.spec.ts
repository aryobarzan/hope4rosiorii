import { expect, test } from "@playwright/test";
import messages from "../messages/en.json";

const { dogsMenu, adoptMenu } = messages.Nav;

test("moving from one nav dropdown to the other never shows both", async ({
  page,
}) => {
  await page.goto("/en");
  const nav = page.getByRole("navigation", {
    name: messages.Nav.label,
    exact: true,
  });
  const dogs = nav.getByRole("button", { name: dogsMenu.label, exact: true });
  const adopt = nav.getByRole("button", { name: adoptMenu.label, exact: true });

  // Retried: hovering does nothing until the header has hydrated
  await expect(async () => {
    await page.mouse.move(0, 400);
    await adopt.hover();
    await expect(adopt).toHaveAttribute("aria-expanded", "true", {
      timeout: 500,
    });
  }).toPass();

  // Record every moment both are open: a plain assertion would retry until
  // the old menu's close delay is over, and miss the overlap
  await nav.evaluate((element) => {
    const state = window as unknown as { overlapped: boolean };
    state.overlapped = false;
    new MutationObserver(() => {
      if (element.querySelectorAll('[aria-expanded="true"]').length > 1) {
        state.overlapped = true;
      }
    }).observe(element, { attributes: true, subtree: true });
  });

  await dogs.hover();
  await expect(dogs).toHaveAttribute("aria-expanded", "true");
  await expect(adopt).toHaveAttribute("aria-expanded", "false");

  // Outlast the close delay: the first menu's timer must not close this one
  await page.waitForTimeout(400);
  await expect(dogs).toHaveAttribute("aria-expanded", "true");
  expect(
    await page.evaluate(
      () => (window as unknown as { overlapped: boolean }).overlapped,
    ),
  ).toBe(false);

  await page.mouse.move(0, 400);
  await expect(dogs).toHaveAttribute("aria-expanded", "false");
});
