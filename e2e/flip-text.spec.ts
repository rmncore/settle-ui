import { expect, test } from "@playwright/test";
import { gotoHydrated } from "./utils";

const URL = "/components/flip-text";
/** Matches FLIP_INTERVAL in src/components/flip-text/flip-text.tsx. */
const INTERVAL = 2600;

const visual = (page: import("@playwright/test").Page) =>
  page.locator("[data-flip-visual]").first();

test("flips to the next word after the interval", async ({ page }) => {
  await page.clock.install();
  await gotoHydrated(page, URL);
  await expect(visual(page)).toHaveAttribute("data-flip-current", "meetings");
  await page.clock.runFor(INTERVAL + 100);
  await expect(visual(page)).toHaveAttribute("data-flip-current", "manuscripts");
});

test("keyboard: the Pause button stops the rotation", async ({ page }) => {
  await page.clock.install();
  await gotoHydrated(page, URL);
  const pause = page.getByRole("button", { name: "Pause rotating words" });
  // Tab until the pause control has focus.
  for (let i = 0; i < 20 && !(await pause.evaluate((el) => el === document.activeElement)); i++) {
    await page.keyboard.press("Tab");
  }
  await expect(pause).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Play rotating words" })).toBeFocused();
  await page.clock.runFor(INTERVAL * 3);
  await expect(visual(page)).toHaveAttribute("data-flip-current", "meetings");
  await page.keyboard.press("Space");
  await page.clock.runFor(INTERVAL + 100);
  await expect(visual(page)).toHaveAttribute("data-flip-current", "manuscripts");
});

test("exposes one stable sentence to assistive tech", async ({ page }) => {
  await gotoHydrated(page, URL);
  await expect(page.getByRole("heading", { level: 2 })).toHaveAccessibleName(
    "A notebook for meetings, manuscripts, lesson plans and field notes",
  );
});

test("reduced motion: first word, static", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.clock.install();
  await gotoHydrated(page, URL);
  await page.clock.runFor(INTERVAL * 3);
  await expect(visual(page)).toHaveAttribute("data-flip-current", "meetings");
  await expect(page.locator("[data-flip-running]")).toHaveCount(0);
  const transform = await page
    .locator("[data-flip-word]")
    .first()
    .evaluate((el) => getComputedStyle(el).transform);
  expect(transform).toBe("none");
});

for (const scheme of ["light", "dark"] as const) {
  test(`screenshot ${scheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
    await page.clock.install();
    await gotoHydrated(page, URL);
    await expect(page.getByRole("main")).toHaveScreenshot(`flip-text-${scheme}.png`);
  });
}
