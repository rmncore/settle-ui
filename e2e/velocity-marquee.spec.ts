import { expect, test, type Page } from "@playwright/test";
import { gotoHydrated } from "./utils";

const URL = "/components/velocity-marquee";

const trackX = (page: Page) =>
  page
    .locator("[data-marquee-track]")
    .first()
    .evaluate((el) => new DOMMatrixReadOnly(getComputedStyle(el).transform).e);

test("moves over time and stops when paused", async ({ page }) => {
  await gotoHydrated(page, URL);
  const a = await trackX(page);
  await page.waitForTimeout(500);
  const b = await trackX(page);
  expect(b).not.toBeCloseTo(a, 0);

  await page.getByRole("button", { name: "Pause scrolling content" }).first().click();
  const c = await trackX(page);
  await page.waitForTimeout(500);
  expect(await trackX(page)).toBeCloseTo(c, 1);
  await expect(page.getByRole("button", { name: "Play scrolling content" }).first()).toBeVisible();
});

test("scrolling the page changes the speed", async ({ page }) => {
  await gotoHydrated(page, URL);
  const sample = async () => {
    const a = await trackX(page);
    await page.waitForTimeout(200);
    return Math.abs((await trackX(page)) - a);
  };
  const idle = await sample();
  const a = await trackX(page);
  for (let i = 0; i < 6; i++) {
    await page.mouse.wheel(0, 120);
    await page.waitForTimeout(30);
  }
  const boosted = Math.abs((await trackX(page)) - a);
  expect(boosted).toBeGreaterThan(idle);
});

test("reduced motion: one static copy, no pause button", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await gotoHydrated(page, URL);
  await expect(page.locator("[data-marquee-track]")).toHaveCount(0);
  await expect(page.getByText("Northwind", { exact: true })).toHaveCount(1);
  await expect(page.getByRole("button", { name: /scrolling content/ })).toHaveCount(0);
});

for (const scheme of ["light", "dark"] as const) {
  test(`screenshot ${scheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
    await gotoHydrated(page, URL);
    await expect(page.getByRole("main")).toHaveScreenshot(`velocity-marquee-${scheme}.png`);
  });
}
