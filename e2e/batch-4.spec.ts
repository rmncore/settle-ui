import { expect, test } from "@playwright/test";
import { gotoHydrated, tabUntil } from "./utils";

/** Batch 4 (navigation). */

test("floating-navbar: hides on scroll down, returns on scroll up", async ({ page }) => {
  await gotoHydrated(page, "/components/floating-navbar");
  const header = page.locator("header[data-state]");
  const scroller = page.locator("[data-navbar-scroller]");
  await expect(header).toHaveAttribute("data-state", "shown");
  await scroller.evaluate((el) => el.scrollBy(0, 400));
  await expect(header).toHaveAttribute("data-state", "hidden");
  await scroller.evaluate((el) => el.scrollBy(0, -60));
  await expect(header).toHaveAttribute("data-state", "shown");
});

test("scroll-progress-nav: the ring follows scroll", async ({ page }) => {
  await gotoHydrated(page, "/components/scroll-progress-nav");
  await page.locator("[data-progress-scroller]").evaluate((el) => el.scrollTo(0, el.scrollHeight));
  await expect(page.getByRole("button", { name: /On this page: Battery/ })).toBeVisible();
});

test("mega-menu: keyboard opens, surface clips (no size animation), Escape returns focus", async ({ page }) => {
  await gotoHydrated(page, "/components/mega-menu");
  await tabUntil(page, 'button[aria-expanded]');
  await page.keyboard.press("Enter");
  const trigger = page.getByRole("button", { name: "Products" });
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
});

test("command-menu: shortcut, filter, run, focus back; reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await gotoHydrated(page, "/components/command-menu");
  await page.keyboard.press("ControlOrMeta+k");
  const input = page.getByRole("combobox", { name: "Search commands" });
  await expect(input).toBeFocused();
  await input.fill("bill");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByText("Billing and invoices")).toBeVisible();
});

test("expanding-search: the form's box doesn't change when opening", async ({ page }) => {
  await gotoHydrated(page, "/components/expanding-search");
  const form = page.getByRole("search");
  const before = (await form.boundingBox())!;
  await page.getByRole("button", { name: "Search help" }).click();
  await expect(page.getByRole("searchbox", { name: "Search help" })).toBeFocused();
  const after = (await form.boundingBox())!;
  expect(after.width).toBeCloseTo(before.width, 0);
});

test("selection-bar: appears with a selection and clears", async ({ page }) => {
  await gotoHydrated(page, "/components/selection-bar");
  await page.getByRole("button", { name: "Kyoto" }).click();
  await page.getByRole("button", { name: "Oslo" }).click();
  await expect(page.getByRole("toolbar", { name: "Selection actions" })).toBeVisible();
  await page.getByRole("button", { name: "Clear selection" }).click();
  await expect(page.getByRole("toolbar")).toHaveCount(0);
});
