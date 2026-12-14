import { expect, test, type Locator } from "@playwright/test";
import { gotoHydrated } from "./utils";

const URL = "/components/dock";

const scaleOf = (locator: Locator) =>
  locator.evaluate((el) => new DOMMatrixReadOnly(getComputedStyle(el).transform).a);

test("magnifies the tile under the pointer most, neighbours less, without overlap", async ({ page }) => {
  await gotoHydrated(page, URL);
  const mail = page.getByRole("button", { name: "Mail" });
  const box = (await mail.boundingBox())!;
  await page.mouse.move(box.x - 200, box.y + box.height / 2);
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 8 });
  await page.waitForTimeout(800);

  const tiles = page.locator("[data-dock-item]");
  const scales = await Promise.all((await tiles.all()).map(scaleOf));
  const mailIndex = 2;
  expect(scales[mailIndex]!).toBeGreaterThan(1.4);
  expect(scales[mailIndex - 1]!).toBeGreaterThan(1);
  expect(scales[mailIndex - 1]!).toBeLessThan(scales[mailIndex]!);
  expect(scales.at(-1)!).toBeCloseTo(1, 2);

  const rects = await Promise.all((await tiles.all()).map((t) => t.boundingBox()));
  for (let i = 1; i < rects.length; i++) {
    expect(rects[i]!.x).toBeGreaterThanOrEqual(rects[i - 1]!.x + rects[i - 1]!.width - 0.5);
  }
  await expect(page.locator("[data-dock-label]:not([inert])")).toHaveText("Mail");
});

test("keyboard focus shows the label and magnifies", async ({ page }) => {
  await gotoHydrated(page, URL);
  const home = page.getByRole("link", { name: "Home" });
  await home.focus();
  await page.keyboard.press("Tab");
  const search = page.getByRole("button", { name: "Search", exact: true });
  await expect(search).toBeFocused();
  // The previous label may still be fading out (inert); check the live one.
  await expect(page.locator("[data-dock-label]:not([inert])")).toHaveText("Search");
  await expect.poll(() => scaleOf(search)).toBeGreaterThan(1.4);
});

test("reduced motion: tiles stay at rest under the pointer", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await gotoHydrated(page, URL);
  const mail = page.getByRole("button", { name: "Mail" });
  await mail.hover();
  await page.waitForTimeout(500);
  expect(await scaleOf(mail)).toBeCloseTo(1, 3);
});

for (const scheme of ["light", "dark"] as const) {
  test(`screenshot ${scheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
    await gotoHydrated(page, URL);
    await expect(page.getByRole("navigation", { name: "Apps" })).toHaveScreenshot(`dock-${scheme}.png`);
  });
}
