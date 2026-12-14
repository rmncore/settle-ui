import { expect, test } from "@playwright/test";
import { gotoHydrated } from "./utils";

const URL = "/components/rolling-number";

test("rapid changes settle on the final value with no stranded columns", async ({ page }) => {
  await gotoHydrated(page, URL);
  const monthly = page.getByRole("radio", { name: "Monthly" });
  const yearly = page.getByRole("radio", { name: "Yearly" });
  for (let i = 0; i < 5; i++) {
    await yearly.click();
    await monthly.click();
  }
  await yearly.click();
  const card = page.getByRole("article").filter({ hasText: "Studio" });
  await expect(card.locator(".sr-only").first()).toHaveText("$12.50");
  // Exiting columns are removed once their exit finishes.
  await expect
    .poll(() => card.locator("[data-rolling-visual]").first().locator("[data-digit-column]").count())
    .toBe(4);
});

test("reduced motion: renders plain text, no digit strips", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await gotoHydrated(page, URL);
  await expect(page.locator("[data-digit-column]")).toHaveCount(0);
  await expect(page.locator("[data-rolling-static]").first()).toHaveText("$8.00");
});

for (const scheme of ["light", "dark"] as const) {
  test(`screenshot ${scheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
    await gotoHydrated(page, URL);
    await expect(page.getByRole("main")).toHaveScreenshot(`rolling-number-${scheme}.png`);
  });
}
