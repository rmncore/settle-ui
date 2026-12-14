import { expect, test } from "@playwright/test";
import { gotoHydrated } from "./utils";

const URL = "/components/uptime-bars";

test("hovering a bar shows its label", async ({ page }) => {
  await gotoHydrated(page, URL);
  const bar = page.getByRole("option").nth(41);
  await bar.hover();
  await expect(page.locator("[data-uptime-label]")).toContainText("Outage");
});

test("keyboard: arrows inspect days", async ({ page }) => {
  await gotoHydrated(page, URL);
  const box = page.getByRole("listbox", { name: "Component registry, daily uptime" });
  await box.focus();
  await page.keyboard.press("Home");
  const first = await page.getByRole("option").first().getAttribute("id");
  await expect(box).toHaveAttribute("aria-activedescendant", first!);
});

test("reduced motion: bars are at full height immediately", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await gotoHydrated(page, URL);
  const scaleY = await page
    .locator('[role="option"] > span')
    .first()
    .evaluate((el) => new DOMMatrixReadOnly(getComputedStyle(el).transform).d);
  expect(scaleY).toBeCloseTo(1, 2);
});

for (const scheme of ["light", "dark"] as const) {
  test(`screenshot ${scheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
    await gotoHydrated(page, URL);
    await expect(page.getByRole("main")).toHaveScreenshot(`uptime-bars-${scheme}.png`);
  });
}
