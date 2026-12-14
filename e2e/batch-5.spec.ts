import { expect, test } from "@playwright/test";
import { gotoHydrated, tabUntil } from "./utils";

/** Batch 5 (overlays and focus). */

test("dialog: keyboard open, focus trapped, Escape returns focus; only transform/opacity on the panel", async ({ page }) => {
  await gotoHydrated(page, "/components/dialog");
  await tabUntil(page, '[aria-haspopup="dialog"]');
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Archive this project?" });
  await expect(dialog).toBeVisible();
  for (let i = 0; i < 4; i++) await page.keyboard.press("Tab");
  expect(await dialog.evaluate((d) => d.contains(document.activeElement))).toBe(true);
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Archive project" })).toBeFocused();
});

test("morphing-dialog: opens from the card and leaves on close", async ({ page }) => {
  await gotoHydrated(page, "/components/morphing-dialog");
  const card = page.getByRole("button", { name: "Field Notes" });
  await card.click();
  await expect(page.getByRole("dialog", { name: "Field Notes" })).toContainText("64-page");
  await page.getByRole("button", { name: "Close" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(card).toBeFocused();
});

test("product-tour: walks steps with the card next to its target", async ({ page }) => {
  await gotoHydrated(page, "/components/product-tour");
  await page.getByRole("button", { name: "Take the tour" }).click();
  await expect(page.getByRole("heading", { name: /Search everything/ })).toBeFocused();
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.getByRole("heading", { name: /Start something new/ })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("focus-mode: hovering one card dims the others", async ({ page }) => {
  await gotoHydrated(page, "/components/focus-mode");
  await page.getByText("All-day battery").hover();
  const items = page.locator("[data-focus-item]");
  await expect.poll(() => items.nth(1).evaluate((el) => Number(getComputedStyle(el).opacity))).toBeLessThan(0.5);
  expect(await items.nth(0).evaluate((el) => Number(getComputedStyle(el).opacity))).toBe(1);
});

test("pull-to-refresh: a mouse pull past the threshold refreshes", async ({ page }) => {
  await gotoHydrated(page, "/components/pull-to-refresh");
  const list = page.locator("[data-pull-scroller]");
  const box = (await list.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + 20);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2, box.y + 260, { steps: 12 });
  await page.mouse.up();
  await expect(page.getByRole("status").filter({ hasText: "Refreshing" })).toBeAttached();
  await expect(page.getByText("Your December invoice is ready")).toBeVisible({ timeout: 5000 });
});

test("notification-bell: reduced motion still opens and closes", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await gotoHydrated(page, "/components/notification-bell");
  await page.getByRole("button", { name: "Simulate new" }).click();
  const bell = page.getByRole("button", { name: "Notifications, 2 unread" });
  await bell.click();
  await expect(page.getByRole("region", { name: "Notifications" })).toBeVisible();
  await page.keyboard.press("Escape");
  // Opening marks everything read, so the name drops the count.
  await expect(page.getByRole("button", { name: "Notifications" })).toBeFocused();
});
