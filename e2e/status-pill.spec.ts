import { expect, test } from "@playwright/test";
import { gotoHydrated } from "./utils";

const URL = "/components/status-pill";

test("keyboard: Enter opens, Escape closes and focus stays on the trigger", async ({ page }) => {
  await gotoHydrated(page, URL);
  const trigger = page.getByRole("button", { expanded: false }).filter({ hasText: /files/ });
  await trigger.focus();
  await page.keyboard.press("Enter");
  const open = page.getByRole("button", { expanded: true });
  await expect(open).toBeFocused();
  await expect(page.getByRole("region", { name: "Details" })).toContainText("brief-v3.pdf");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("region", { name: "Details" })).toHaveCount(0);
  await expect(page.getByRole("button", { expanded: false }).filter({ hasText: /files/ })).toBeFocused();
});

test("reduced motion: the surface has its final size right after opening", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await gotoHydrated(page, URL);
  const surface = page.locator('[data-state="open"], [data-state="closed"]').first();
  await page.getByRole("button", { expanded: false }).filter({ hasText: /files/ }).click();
  const first = (await surface.boundingBox())!;
  await page.waitForTimeout(600);
  const settled = (await surface.boundingBox())!;
  expect(first.width).toBeCloseTo(settled.width, 0);
  expect(first.height).toBeCloseTo(settled.height, 0);
});

test("surface morph animates transform, not width/height", async ({ page }) => {
  await gotoHydrated(page, URL);
  const surface = page.locator('[data-state="closed"]').first();
  await page.getByRole("button", { expanded: false }).filter({ hasText: /files/ }).click();
  await page.waitForTimeout(80);
  const style = await page.locator('[data-state="open"]').first().getAttribute("style");
  expect(style ?? "").toMatch(/transform/);
  expect(style ?? "").not.toMatch(/(^|;)\s*(width|height):/);
  await expect(surface).toHaveCount(0);
});

for (const scheme of ["light", "dark"] as const) {
  test(`screenshot ${scheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
    await gotoHydrated(page, URL);
    await page.getByRole("button", { expanded: false }).filter({ hasText: /files/ }).click();
    // Let the demo upload finish so the screenshot is stable.
    await expect(page.getByRole("status").filter({ hasText: "Upload complete" })).toHaveCount(1, { timeout: 15_000 });
    await page.waitForTimeout(400);
    await expect(page.locator('[data-state="open"]')).toHaveScreenshot(`status-pill-${scheme}.png`);
  });
}
