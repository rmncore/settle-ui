import { expect, test } from "@playwright/test";
import { gotoHydrated, tabUntil } from "./utils";

const URL = "/components/segmented-control";

test("keyboard: Tab lands on the selected item, arrows change it, ring is visible", async ({ page }) => {
  await gotoHydrated(page, URL);
  await tabUntil(page, '[role="radio"]');
  const week = page.getByRole("radio", { name: "Week" });
  await expect(week).toBeFocused();
  await expect(week).toHaveCSS("--tw-ring-shadow", /.+/);

  await page.keyboard.press("ArrowRight");
  const month = page.getByRole("radio", { name: "Month" });
  await expect(month).toBeFocused();
  await expect(month).toHaveAttribute("aria-checked", "true");
});

test("reduced motion: surface is in place immediately after a change", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await gotoHydrated(page, URL);
  const year = page.getByRole("radio", { name: "Year" });
  await year.click();
  const [surface, item] = await Promise.all([
    page.locator("[data-segmented-surface]").boundingBox(),
    year.boundingBox(),
  ]);
  expect(surface?.x).toBeCloseTo(item!.x, 0);
});

test("surface animates transform only", async ({ page }) => {
  await gotoHydrated(page, URL);
  await page.getByRole("radio", { name: "Year" }).click();
  const transform = await page
    .locator("[data-segmented-surface]")
    .evaluate((el) => getComputedStyle(el).transitionProperty);
  // Motion drives layout animations through inline transforms, not CSS transitions on box props.
  expect(transform).not.toMatch(/width|height|left|top/);
});

for (const scheme of ["light", "dark"] as const) {
  test(`screenshot ${scheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
    await gotoHydrated(page, URL);
    await expect(page.getByRole("radiogroup")).toHaveScreenshot(`segmented-control-${scheme}.png`);
  });
}
