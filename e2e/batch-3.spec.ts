import { expect, test } from "@playwright/test";
import { gotoHydrated, tabUntil } from "./utils";

/** Batch 3 (buttons and small motion). */

test("magnetic: leans toward the pointer within its max, by transform", async ({ page }) => {
  await gotoHydrated(page, "/components/magnetic-button");
  const button = page.getByRole("button", { name: "Start free trial" });
  const box = (await button.boundingBox())!;
  // Just above-right of the button, inside its attraction zone (not the neighbour's, which overlaps to the right).
  await page.mouse.move(box.x + box.width * 0.8, box.y - 10, { steps: 8 });
  const body = page.locator("[data-magnetic-body]").first();
  await expect.poll(() => body.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m41)).toBeGreaterThan(1);
  expect(await body.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m41)).toBeLessThanOrEqual(10.5);
});

test("status-button: width stays fixed from idle to loading", async ({ page }) => {
  await gotoHydrated(page, "/components/status-button");
  // Locate by attribute: the accessible name changes with each state.
  const b = page.locator("button[data-status]");
  const w = (await b.boundingBox())!.width;
  await b.click();
  await expect(b).toHaveAttribute("aria-busy", "true");
  expect((await b.boundingBox())!.width).toBeCloseTo(w, 0);
  await expect(b).toHaveAttribute("data-status", "success", { timeout: 10_000 });
  expect((await b.boundingBox())!.width).toBeCloseTo(w, 0);
});

test("split-button: keyboard opens the menu and returns focus", async ({ page }) => {
  await gotoHydrated(page, "/components/split-button");
  await tabUntil(page, '[aria-haspopup="menu"]');
  await page.keyboard.press("Enter");
  await expect(page.getByRole("menuitem", { name: /Save as draft/ })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "More options" })).toBeFocused();
});

test("expanding-icon-button: opening doesn't change the button's box", async ({ page }) => {
  await gotoHydrated(page, "/components/expanding-icon-button");
  const b = page.getByRole("button", { name: "Book a call" });
  const before = (await b.boundingBox())!;
  await b.hover();
  await expect(b).toHaveAttribute("data-state", "open");
  const after = (await b.boundingBox())!;
  expect(after.width).toBeCloseTo(before.width, 0);
});

test("menu-toggle: controls the nav; reduced motion still toggles", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await gotoHydrated(page, "/components/menu-toggle");
  const t = page.getByRole("button", { name: "Menu" });
  await t.click();
  await expect(t).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByRole("navigation", { name: "Main" })).toBeVisible();
});

test("badge and loader: no animation under reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await gotoHydrated(page, "/components/badge");
  await expect(page.locator("[data-badge-ping]")).toHaveCount(0);
  await page.getByRole("button", { name: "Remove Design" }).click();
  await expect(page.getByText("Design", { exact: true })).toHaveCount(0);
  await gotoHydrated(page, "/components/loader");
  expect(await page.locator("[data-loader] *").evaluateAll((els) => els.filter((e) => getComputedStyle(e).animationName !== "none").length)).toBe(0);
});

test("alert: dismiss removes it", async ({ page }) => {
  await gotoHydrated(page, "/components/alert");
  await page.getByRole("button", { name: "Dismiss" }).click();
  await expect(page.getByText("A software update is ready")).toHaveCount(0);
});
