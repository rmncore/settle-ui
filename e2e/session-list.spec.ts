import { expect, test } from "@playwright/test";
import { gotoHydrated } from "./utils";

const URL = "/components/session-list";

test("keyboard: signing out moves focus to the next session", async ({ page }) => {
  await gotoHydrated(page, URL);
  await page.getByRole("button", { name: "Sign out Chrome on Windows 11" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Sign out Safari on iPhone 16" })).toBeFocused();
  await expect(page.getByRole("status")).toHaveText("Signed out Chrome on Windows 11");
});

test("rows below slide up with transforms, not layout properties", async ({ page }) => {
  await gotoHydrated(page, URL);
  await page.getByRole("button", { name: "Sign out Chrome on Windows 11" }).click();
  await page.waitForTimeout(60);
  const style = (await page.locator("[data-session]").filter({ hasText: "Firefox" }).getAttribute("style")) ?? "";
  expect(style).not.toMatch(/(^|;)\s*(top|height|margin)/);
});

test("reduced motion: removal uses no transforms", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await gotoHydrated(page, URL);
  await page.getByRole("button", { name: "Sign out Chrome on Windows 11" }).click();
  await page.waitForTimeout(40);
  const transforms = await page
    .locator("[data-session]")
    .evaluateAll((els) => els.map((el) => getComputedStyle(el).transform));
  expect(transforms.every((t) => t === "none")).toBe(true);
});

for (const scheme of ["light", "dark"] as const) {
  test(`screenshot ${scheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
    await gotoHydrated(page, URL);
    await expect(page.getByRole("region", { name: "Active sessions" })).toHaveScreenshot(`session-list-${scheme}.png`);
  });
}
