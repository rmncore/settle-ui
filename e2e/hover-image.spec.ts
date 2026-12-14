import { expect, test, type Page } from "@playwright/test";
import { gotoHydrated } from "./utils";

const URL = "/components/hover-image";

const frame = (page: Page) => page.locator("[data-hover-image-frame]");
const surface = (page: Page) => page.locator("[data-hover-image-surface]");

async function frameCenter(page: Page) {
  const box = (await frame(page).boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

test("hovering a row reveals its image, which trails the pointer @timing", async ({ page }) => {
  await gotoHydrated(page, URL);
  const row = page.getByRole("link", { name: /Salt Atlas/ });
  const box = (await row.boundingBox())!;
  await page.mouse.move(box.x + 40, box.y + box.height / 2);
  await expect(surface(page)).toBeVisible();
  await expect(page.locator('[data-hover-image-media="salt-atlas"]')).toBeAttached();
  await page.mouse.move(box.x + 400, box.y + box.height / 2, { steps: 4 });
  // Smoothed, not 1:1: immediately after the move the frame lags behind.
  const lagging = await frameCenter(page);
  expect(lagging.x).toBeLessThan(box.x + 400 - 1);
  await page.waitForTimeout(900);
  const settled = await frameCenter(page);
  expect(settled.x).toBeCloseTo(box.x + 400, -1);
});

test("leaving the list hides the frame", async ({ page }) => {
  await gotoHydrated(page, URL);
  const row = page.getByRole("link", { name: /Harbour House/ });
  await row.hover();
  await expect(surface(page)).toBeVisible();
  await page.mouse.move(5, 5);
  await expect(surface(page)).toHaveCount(0);
});

test("keyboard: focus shows the focused row's image, tabbing moves it", async ({ page }) => {
  await gotoHydrated(page, URL);
  await page.getByRole("link", { name: /Harbour House/ }).focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: /Harbour House/ })).toBeFocused();
  await expect(page.locator('[data-hover-image-media="harbour-house"]')).toBeAttached();
  await page.keyboard.press("Tab");
  await expect(page.locator('[data-hover-image-media="salt-atlas"]')).toBeAttached();
});

test("reduced motion: the frame stays put while the pointer moves", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await gotoHydrated(page, URL);
  const row = page.getByRole("link", { name: /North Field/ });
  const box = (await row.boundingBox())!;
  await page.mouse.move(box.x + 20, box.y + box.height / 2);
  await expect(surface(page)).toBeVisible();
  const before = await frameCenter(page);
  await page.mouse.move(box.x + 300, box.y + box.height / 2, { steps: 6 });
  await page.waitForTimeout(300);
  const after = await frameCenter(page);
  expect(after.x).toBeCloseTo(before.x, 0);
});

for (const scheme of ["light", "dark"] as const) {
  test(`screenshot ${scheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
    await gotoHydrated(page, URL);
    await expect(page.getByRole("main")).toHaveScreenshot(`hover-image-${scheme}.png`);
  });
}
