import { expect, test } from "@playwright/test";
import { gotoHydrated } from "./utils";

const URL = "/components/metrics-overview";

test("keyboard: changing range updates values and announces it", async ({ page }) => {
  await gotoHydrated(page, URL);
  await page.getByRole("radio", { name: "Week" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("radio", { name: "Month" })).toHaveAttribute("aria-checked", "true");
  await expect(page.getByRole("group", { name: "Commits" }).locator(".sr-only").first()).toHaveText("412");
  await expect(page.getByRole("status").filter({ hasText: "Showing" })).toHaveText("Showing Month");
});

test("sparklines morph instead of redrawing", async ({ page }) => {
  await gotoHydrated(page, URL);
  const line = page.getByRole("group", { name: "Commits" }).locator("[data-spark-line]");
  const before = await line.getAttribute("d");
  await page.getByRole("radio", { name: "Today" }).click();
  await page.waitForTimeout(120);
  const mid = await line.getAttribute("d");
  await page.waitForTimeout(800);
  const after = await line.getAttribute("d");
  expect(mid).not.toBe(before);
  expect(mid).not.toBe(after);
});

for (const scheme of ["light", "dark"] as const) {
  test(`screenshot ${scheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
    await gotoHydrated(page, URL);
    await expect(page.getByRole("region", { name: "Overview" })).toHaveScreenshot(`metrics-overview-${scheme}.png`);
  });
}
