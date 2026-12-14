import { expect, test } from "@playwright/test";
import { gotoHydrated, tabUntil } from "./utils";

/** Batch 2 (forms): keyboard paths, reduced motion and layout stability. */

test("select: keyboard opens, picks; reduced motion list has no transform", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await gotoHydrated(page, "/components/select");
  await tabUntil(page, '[role="combobox"]');
  await page.keyboard.press("ArrowDown");
  const pop = page.locator("[data-listbox-popover]");
  await expect(pop).toBeVisible();
  expect(await pop.evaluate((el) => getComputedStyle(el).transform)).toBe("none");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("combobox")).toHaveText(/Stonestown/);
});

test("combobox: type, arrow, enter", async ({ page }) => {
  await gotoHydrated(page, "/components/combobox");
  const input = page.getByRole("combobox");
  await input.fill("swe");
  await page.keyboard.press("Enter");
  await expect(input).toHaveValue("Sweden");
});

test("text-field: an error doesn't move the field below it", async ({ page }) => {
  await gotoHydrated(page, "/components/text-field");
  const password = page.getByLabel("Password", { exact: true });
  // Document position: clicking may scroll the page, which would move viewport coordinates.
  const top = () => password.evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
  const before = await top();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("alert").first()).toBeVisible();
  expect(await top()).toBeCloseTo(before, 0);
});

test("date-picker: open, pick with keyboard, focus returns", async ({ page }) => {
  await gotoHydrated(page, "/components/date-picker");
  const trigger = page.getByRole("button", { name: /Delivery date/ });
  await trigger.click();
  await expect(page.getByRole("dialog", { name: "Delivery date" })).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Enter");
  await expect(trigger).toBeFocused();
  await expect(trigger).not.toHaveText(/Select a date/);
});

test("calendar: PageDown moves to the next month", async ({ page }) => {
  await gotoHydrated(page, "/components/calendar");
  await page.getByRole("button", { name: /December 14, 2026/ }).focus();
  await page.keyboard.press("PageDown");
  await expect(page.getByRole("grid", { name: "January 2027" })).toBeVisible();
});

test("drag-to-confirm: a full drag confirms; a partial one springs back @timing", async ({ page }) => {
  await gotoHydrated(page, "/components/drag-to-confirm");
  const handle = page.locator("[data-confirm-handle]");
  const track = (await handle.locator("xpath=../..").boundingBox())!;
  const h = (await handle.boundingBox())!;
  const y = h.y + h.height / 2;
  await page.mouse.move(h.x + h.width / 2, y);
  await page.mouse.down();
  await page.mouse.move(h.x + track.width * 0.5, y, { steps: 12 });
  await page.mouse.up();
  await expect(handle).toHaveAttribute("aria-valuenow", "0");
  // Wait for the spring back to land before grabbing it again.
  await expect.poll(async () => (await handle.boundingBox())!.x).toBeCloseTo(h.x, 0);
  await page.mouse.move(h.x + h.width / 2, y);
  await page.mouse.down();
  await page.mouse.move(track.x + track.width + 40, y, { steps: 20 });
  await page.mouse.up();
  await expect(handle).toHaveAttribute("aria-valuetext", "Paid");
});

test("rotary-dial: keys change the value; the knob rotates with transform", async ({ page }) => {
  await gotoHydrated(page, "/components/rotary-dial");
  await tabUntil(page, '[role="slider"]');
  await page.keyboard.press("End");
  await expect(page.getByRole("slider")).toHaveAttribute("aria-valuenow", "28");
  await expect
    .poll(() => page.locator("[data-dial-knob]").evaluate((el) => getComputedStyle(el).transform))
    .not.toBe("none");
});

test("stepper and file-upload render their states", async ({ page }) => {
  await gotoHydrated(page, "/components/stepper");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.locator('[aria-current="step"]')).toContainText("Payment");
  await gotoHydrated(page, "/components/file-upload");
  await expect(page.getByRole("status")).toContainText("1 of 2 uploaded");
});
