import { expect, test } from "@playwright/test";
import { gotoHydrated } from "./utils";

const URL = "/components/hold-to-confirm";

test("keyboard: holding Space confirms and focus stays on the button", async ({ page }) => {
  await gotoHydrated(page, URL);
  const button = page.getByRole("button", { name: /hold to delete/i });
  await button.focus();
  await page.keyboard.down("Space");
  await expect(page.getByRole("status")).toHaveText("Project deleted", { timeout: 4000 });
  await page.keyboard.up("Space");
  await expect(button).toBeFocused();
});

test("releasing early cancels", async ({ page }) => {
  await gotoHydrated(page, URL);
  const button = page.getByRole("button", { name: /hold to delete/i });
  await button.focus();
  await page.keyboard.down("Space");
  await page.waitForTimeout(500);
  await page.keyboard.up("Space");
  await page.waitForTimeout(2200);
  await expect(page.getByRole("status")).toHaveText("");
});

test("only clip-path animates on the fill (no layout properties)", async ({ page }) => {
  await gotoHydrated(page, URL);
  const fill = page.locator("[data-hold-fill]");
  await page.getByRole("button", { name: /hold to delete/i }).focus();
  await page.keyboard.down("Space");
  await page.waitForTimeout(300);
  const style = await fill.getAttribute("style");
  await page.keyboard.up("Space");
  expect(style).toMatch(/clip-path: ?inset\(/);
  expect(style).not.toMatch(/inset\(0(px)? 100%/); // the wipe has moved
  expect(style).not.toMatch(/width|height|left|top/);
});

test("reduced motion: fill fades instead of wiping", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await gotoHydrated(page, URL);
  const style = await page.locator("[data-hold-fill]").getAttribute("style");
  expect(style).toMatch(/opacity/);
  expect(style).not.toMatch(/inset\(/);
});

for (const scheme of ["light", "dark"] as const) {
  test(`screenshot ${scheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
    await gotoHydrated(page, URL);
    await expect(page.getByRole("article")).toHaveScreenshot(`hold-to-confirm-${scheme}.png`);
  });
}
