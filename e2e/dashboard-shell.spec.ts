import { expect, test } from "@playwright/test";
import { gotoHydrated } from "./utils";

const URL = "/components/dashboard-shell";

test("keyboard: Tab reaches items and toggle; Enter selects and collapses; ring visible", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await gotoHydrated(page, URL);
  const nav = page.getByRole("navigation", { name: "Main" });
  await nav.getByRole("button").first().focus();

  await page.keyboard.press("Tab"); // My issues
  await page.keyboard.press("Tab"); // Active
  const active = nav.getByRole("button", { name: "Active" });
  await expect(active).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(active).toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("heading", { level: 2, name: "Active" })).toBeVisible();

  const toggle = page.getByRole("button", { name: "Sidebar" });
  await toggle.focus();
  await expect(toggle).toHaveCSS("--tw-ring-shadow", /.+/);
  await page.keyboard.press("Enter");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(toggle).toBeFocused();

  // Collapsed: keyboard focus on an item shows its label beside the rail.
  await nav.getByRole("button", { name: "Inbox" }).focus();
  await page.keyboard.press("Tab");
  await expect(page.locator("[data-dashboard-tooltip]")).toHaveText("My issues");
  await page.keyboard.press("Escape");
  await expect(page.locator("[data-dashboard-tooltip]")).toHaveCount(0);
});

test("collapse animates clip-path and transform only; panel width is constant", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await gotoHydrated(page, URL);
  const panel = page.locator("[data-dashboard-panel]");
  const before = (await panel.boundingBox())!.width;
  await page.getByRole("button", { name: "Sidebar" }).click();
  await page.waitForTimeout(100);
  const mid = await panel.evaluate((el) => ({
    clip: getComputedStyle(el).clipPath,
    width: el.getBoundingClientRect().width,
  }));
  expect(mid.width).toBeCloseTo(before, 0);
  expect(mid.clip).toMatch(/inset/);
  const sectionStyle = (await page.locator("section[aria-labelledby]").getAttribute("style")) ?? "";
  expect(sectionStyle).not.toMatch(/(^|;)\s*(width|left|margin)/);
  await page.waitForTimeout(600);
  expect(await panel.evaluate((el) => getComputedStyle(el).clipPath)).toMatch(/176px/);
});

test("icons stay put when collapsing", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await gotoHydrated(page, URL);
  const icon = page.getByRole("button", { name: "Backlog" }).locator("[data-dashboard-icon]");
  const a = (await icon.boundingBox())!;
  await page.getByRole("button", { name: "Sidebar" }).click();
  await page.waitForTimeout(250);
  const b = (await icon.boundingBox())!;
  expect(b.x).toBeCloseTo(a.x, 0);
  expect(b.y).toBeCloseTo(a.y, 0);
});

test("reduced motion: collapse is instant", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await gotoHydrated(page, URL);
  const content = page.locator("[data-dashboard-content]");
  await page.getByRole("button", { name: "Sidebar" }).click();
  await page.waitForTimeout(50);
  const first = (await content.boundingBox())!;
  await page.waitForTimeout(500);
  const settled = (await content.boundingBox())!;
  expect(first.x).toBeCloseTo(settled.x, 0);
  expect(await page.locator("[data-dashboard-panel]").evaluate((el) => getComputedStyle(el).clipPath)).toMatch(/176px/);
});

for (const scheme of ["light", "dark"] as const) {
  test(`screenshot ${scheme}`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
    await gotoHydrated(page, URL);
    const shell = page.locator("[data-dashboard-panel]").locator("xpath=ancestor::div[contains(@class,'rounded-su-lg')][1]");
    await expect(shell).toHaveScreenshot(`dashboard-shell-${scheme}.png`);
  });
}
