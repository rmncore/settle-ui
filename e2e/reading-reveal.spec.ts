import { expect, test, type Page } from "@playwright/test";
import { gotoHydrated } from "./utils";

const URL = "/components/reading-reveal";

const opacities = (page: Page) =>
  page
    .locator("[data-reveal-word]")
    .evaluateAll((els) => els.map((el) => Number(getComputedStyle(el).opacity)));

test("scrolling lights words in order and scrolling back dims them", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await gotoHydrated(page, URL);
  const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
  const start = await opacities(page);
  expect(start.at(-1)!).toBeLessThan(0.5);

  await page.mouse.wheel(0, 500);
  await page.waitForTimeout(300);
  const mid = await opacities(page);
  // Earlier words are at least as lit as later ones, and more is lit than before.
  for (let i = 1; i < mid.length; i++) expect(mid[i]!).toBeLessThanOrEqual(mid[i - 1]! + 0.001);
  expect(sum(mid)).toBeGreaterThan(sum(start) + 1);

  await page.mouse.wheel(0, -2000);
  await page.waitForTimeout(300);
  const back = await opacities(page);
  expect(sum(back)).toBeLessThan(sum(mid) - 1);
  expect(back.at(-1)!).toBeLessThan(0.5);
});

test("reduced motion: every word is fully opaque", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await gotoHydrated(page, URL);
  expect((await opacities(page)).every((o) => o === 1)).toBe(true);
});

for (const scheme of ["light", "dark"] as const) {
  test(`screenshot ${scheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
    await gotoHydrated(page, URL);
    await expect(page.locator("p").filter({ hasText: "Built for the long afternoon" })).toHaveScreenshot(
      `reading-reveal-${scheme}.png`,
    );
  });
}
