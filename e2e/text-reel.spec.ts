import { expect, test, type Page } from "@playwright/test";
import { gotoHydrated } from "./utils";

const URL = "/components/text-reel";
/** Matches NOTE_PACE_MS in app/components/text-reel/demo.tsx. */
const PACE = 1800;

const liveLines = (page: Page) =>
  page.getByRole("log", { name: "Release notes" }).locator("[data-reel-line]:not([aria-hidden])");

test("streams new lines and keeps only the last four", async ({ page }) => {
  await page.clock.install();
  await gotoHydrated(page, URL);
  await expect(liveLines(page)).toHaveCount(1);
  await page.clock.runFor(PACE * 5 + 100);
  await expect(liveLines(page)).toHaveCount(4);
  await expect(liveLines(page).last()).toHaveText("Offline edits merge cleanly when two devices reconnect.");
});

test("keyboard: Pause stops the stream, Resume continues it", async ({ page }) => {
  await page.clock.install();
  await gotoHydrated(page, URL);
  const pause = page.getByRole("button", { name: "Pause release notes" });
  for (let i = 0; i < 20 && !(await pause.evaluate((el) => el === document.activeElement)); i++) {
    await page.keyboard.press("Tab");
  }
  await expect(pause).toBeFocused();
  await page.keyboard.press("Enter");
  await page.clock.runFor(PACE * 3);
  await expect(liveLines(page)).toHaveCount(1);
  await page.keyboard.press("Enter");
  await page.clock.runFor(PACE + 100);
  await expect(liveLines(page)).toHaveCount(2);
});

test("reduced motion: new lines fade in without moving", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.clock.install();
  await gotoHydrated(page, URL);
  await page.clock.runFor(PACE + 100);
  const newest = liveLines(page).last();
  await expect(newest).toHaveText("Search now finds words inside scanned PDFs and photos.");
  expect(await newest.evaluate((el) => getComputedStyle(el).transform)).toBe("none");
});

for (const scheme of ["light", "dark"] as const) {
  test(`screenshot ${scheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
    await page.clock.install();
    await gotoHydrated(page, URL);
    await expect(page.getByRole("main")).toHaveScreenshot(`text-reel-${scheme}.png`);
  });
}
