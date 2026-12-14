import { expect, test, type Page } from "@playwright/test";
import { gotoHydrated } from "./utils";

const URL = "/components/art-gallery";

const thumb = (page: Page, name: RegExp) => page.getByRole("button", { name });
const dialog = (page: Page) => page.getByRole("dialog");
const artwork = (page: Page) => page.locator("[data-art-gallery-artwork]").last();

async function dragArtwork(page: Page, dy: number, steps: number) {
  const box = (await artwork(page).boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y + dy, { steps });
  await page.mouse.up();
}

test("keyboard: open, navigate, close and return focus", async ({ page }) => {
  await gotoHydrated(page, URL);
  await thumb(page, /Tide Study/).focus();
  await page.keyboard.press("Enter");
  await expect(dialog(page)).toBeVisible();
  await expect(dialog(page).getByRole("button", { name: "Close" })).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(dialog(page)).toHaveAccessibleName(/Orchard in March/);
  await expect(page.getByRole("status")).toContainText("2 of 6");
  await page.keyboard.press("Escape");
  await expect(dialog(page)).toHaveCount(0);
  await expect(thumb(page, /Orchard in March/)).toBeFocused();
});

// @timing tests run alone after the main suite (see playwright.config.ts): release velocity is
// measured from the last ~100ms of pointer samples, which parallel CPU load distorts.
test("a fast short downward fling closes the lightbox @timing", async ({ page }) => {
  await gotoHydrated(page, URL);
  await thumb(page, /Kiln Light/).click();
  await expect(dialog(page)).toBeVisible();
  await page.waitForTimeout(600);
  await dragArtwork(page, 80, 2);
  await expect(dialog(page)).toHaveCount(0);
});

test("a slow short drag springs back @timing", async ({ page }) => {
  await gotoHydrated(page, URL);
  await thumb(page, /Kiln Light/).click();
  await page.waitForTimeout(600);
  const before = (await artwork(page).boundingBox())!;
  await dragArtwork(page, 60, 30);
  await page.waitForTimeout(800);
  await expect(dialog(page)).toBeVisible();
  const after = (await artwork(page).boundingBox())!;
  expect(after.y).toBeCloseTo(before.y, 0);
});

test("reduced motion: the lightbox appears without a morph and dragging does nothing", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await gotoHydrated(page, URL);
  const thumbArt = page.locator('[data-art-thumb="fold"] [data-art-thumb-art]');
  await thumb(page, /Fold/).click();
  await expect(dialog(page)).toBeVisible();
  // The thumbnail never leaves the grid.
  await expect(thumbArt).toHaveCount(1);
  const before = (await artwork(page).boundingBox())!;
  const x = before.x + before.width / 2;
  const y = before.y + before.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y + 150, { steps: 10 });
  const during = (await artwork(page).boundingBox())!;
  await page.mouse.up();
  expect(during.y).toBeCloseTo(before.y, 0);
});

for (const scheme of ["light", "dark"] as const) {
  test(`screenshot ${scheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
    await gotoHydrated(page, URL);
    await expect(page.getByRole("main")).toHaveScreenshot(`art-gallery-${scheme}.png`);
  });

  test(`lightbox screenshot ${scheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
    await gotoHydrated(page, URL);
    await thumb(page, /Two Harbours/).click();
    await expect(dialog(page)).toBeVisible();
    await page.waitForTimeout(400);
    await expect(page).toHaveScreenshot(`art-gallery-lightbox-${scheme}.png`);
  });
}
