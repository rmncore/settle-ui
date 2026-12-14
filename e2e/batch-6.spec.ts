import { expect, test } from "@playwright/test";
import { gotoHydrated, tabUntil } from "./utils";

/** Batch 6 (charts and data). */

test("bar-chart: bars rise on view; keyboard reads values", async ({ page }) => {
  await gotoHydrated(page, "/components/bar-chart");
  const bar = page.locator("[data-bar]").last();
  await expect.poll(() => bar.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).d)).toBeCloseTo(1, 2);
  await tabUntil(page, '[aria-roledescription="chart"]');
  await page.keyboard.press("End");
  await expect(page.locator("[aria-live]").filter({ hasText: "Dec: 2,045" })).toBeAttached();
});

test("bar-chart: reduced motion renders finished", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await gotoHydrated(page, "/components/bar-chart");
  const finished = () =>
    page.locator("[data-bar]").evaluateAll((els) => els.every((el) => { const t = getComputedStyle(el).transform; return t === "none" || new DOMMatrix(t).d === 1; }));
  // Instant once the preference is read (it resolves just after hydration).
  await expect.poll(finished, { timeout: 1000 }).toBe(true);
});

test("area-chart: crosshair follows the mouse by transform; metric switch morphs", async ({ page }) => {
  await gotoHydrated(page, "/components/area-chart");
  const plot = page.locator("[data-line]").locator("xpath=ancestor::div[2]");
  const box = (await plot.boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.5, box.y + box.height / 2);
  await expect(page.locator("[data-crosshair]")).toBeVisible();
  const before = await page.locator("[data-line]").getAttribute("d");
  await page.getByRole("radio", { name: "Sign-ups" }).click();
  await expect.poll(() => page.locator("[data-line]").getAttribute("d")).not.toBe(before);
});

test("live-line-chart: pause control stops the stream", async ({ page }) => {
  await gotoHydrated(page, "/components/live-line-chart");
  await page.getByRole("button", { name: "Pause live updates" }).click();
  const d = await page.locator("[data-live-line]").getAttribute("d");
  await page.waitForTimeout(1500);
  expect(await page.locator("[data-live-line]").getAttribute("d")).toBe(d);
});

test("data-table: sorting reorders rows", async ({ page }) => {
  await gotoHydrated(page, "/components/data-table");
  await page.getByRole("button", { name: "Total" }).click();
  await page.getByRole("button", { name: "Total" }).click();
  await expect(page.getByRole("rowheader").first()).toHaveText("NW-1046");
});

test("comparison-table: only differences hides shared rows", async ({ page }) => {
  await gotoHydrated(page, "/components/comparison-table");
  await page.getByRole("switch", { name: "Only differences" }).click();
  await expect(page.getByRole("row", { name: /Offline access/ })).toHaveCount(0);
  await expect(page.getByRole("row", { name: /Single sign-on/ })).toBeVisible();
});
