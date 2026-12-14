import { expect, test, type Page } from "@playwright/test";
import { gotoHydrated } from "./utils";

const URL = "/components/draggable-marquee";

const trackX = (page: Page) =>
  page
    .locator("[data-marquee-track]")
    .first()
    .evaluate((el) => new DOMMatrixReadOnly(getComputedStyle(el).transform).e);

const copyWidth = (page: Page) =>
  page
    .locator("[data-marquee-copy]")
    .first()
    .evaluate((el) => (el as HTMLElement).offsetWidth);

/** Signed distance between two wrapped track positions. */
const travelled = (from: number, to: number, width: number) =>
  ((((to - from) % width) + width * 1.5) % width) - width / 2;

test("drifts, and glides to a stop when paused", async ({ page }) => {
  await gotoHydrated(page, URL);
  const a = await trackX(page);
  await page.waitForTimeout(500);
  expect(await trackX(page)).not.toBeCloseTo(a, 0);

  await page.getByRole("button", { name: "Pause scrolling content" }).click();
  await page.waitForTimeout(1200);
  const c = await trackX(page);
  await page.waitForTimeout(500);
  expect(await trackX(page)).toBeCloseTo(c, 1);
  await expect(page.getByRole("button", { name: "Play scrolling content" })).toBeVisible();
});

test("dragging moves the row with the pointer @timing", async ({ page }) => {
  await gotoHydrated(page, URL);
  await page.getByRole("button", { name: "Pause scrolling content" }).click();
  await page.waitForTimeout(1200);
  const width = await copyWidth(page);
  const box = (await page.locator("[data-marquee-viewport]").boundingBox())!;
  const y = box.y + box.height / 2;
  const before = await trackX(page);
  await page.mouse.move(box.x + 400, y);
  await page.mouse.down();
  await page.mouse.move(box.x + 380, y, { steps: 4 });
  await page.mouse.move(box.x + 200, y, { steps: 10 });
  await page.waitForTimeout(150); // hold still so the release carries no fling
  await page.mouse.up();
  await page.waitForTimeout(600);
  // A 200px drag (minus up to the 6px start threshold), give or take a few px of settle.
  const moved = travelled(before, await trackX(page), width);
  expect(moved).toBeLessThan(-170);
  expect(moved).toBeGreaterThan(-210);
});

test("arrow keys glide the focused row", async ({ page }) => {
  await gotoHydrated(page, URL);
  await page.getByRole("button", { name: "Pause scrolling content" }).click();
  await page.waitForTimeout(1200);
  const width = await copyWidth(page);
  const region = page.getByRole("region", { name: "The design shelf" });
  await region.focus();
  await expect(region).toBeFocused();
  const before = await trackX(page);
  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(1200);
  expect(travelled(before, await trackX(page), width)).toBeLessThan(-120);
});

test("reduced motion: one copy in a native scroller, no pause button", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await gotoHydrated(page, URL);
  await expect(page.locator("[data-marquee-track]")).toHaveCount(0);
  await expect(page.locator("[data-marquee-scroller]")).toHaveCSS("overflow-x", "auto");
  await expect(page.getByText("Ways of Seeing", { exact: true })).toHaveCount(1);
  await expect(page.getByRole("button", { name: /scrolling content/ })).toHaveCount(0);
});

for (const scheme of ["light", "dark"] as const) {
  test(`screenshot ${scheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
    await gotoHydrated(page, URL);
    await expect(page.getByRole("main")).toHaveScreenshot(`draggable-marquee-${scheme}.png`);
  });
}
