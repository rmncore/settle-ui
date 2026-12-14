import { expect, test } from "@playwright/test";
import { gotoHydrated } from "./utils";

const URL = "/components/discover-button";

test("keyboard: Tab focuses with a visible ring, the label rolls, Enter activates", async ({ page }) => {
  await gotoHydrated(page, URL);
  const link = page.getByRole("link", { name: "Explore the lamp" });
  await link.focus();
  // Programmatic focus may not count as focus-visible; reach it with the keyboard instead.
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  await expect(link).toBeFocused();
  await expect(link).toHaveAttribute("data-state", "rolled");
  const ring = await link
    .locator("[data-discover-pill]")
    .evaluate((el) => getComputedStyle(el).boxShadow);
  expect(ring).not.toBe("none");

  await page.keyboard.press("Tab");
  const button = page.getByRole("button", { name: "Add to bag" });
  await expect(button).toBeFocused();
  await expect(link).toHaveAttribute("data-state", "rest");

  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#lamp-details$/);
});

test("hover rolls the label by one line with transforms, without resizing the pill", async ({ page }) => {
  await gotoHydrated(page, URL);
  const link = page.getByRole("link", { name: "Explore the lamp" });
  const pill = link.locator("[data-discover-pill]");
  const box = (await pill.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await expect(link).toHaveAttribute("data-state", "rolled");
  await page.waitForTimeout(600);
  const word = pill.locator("[data-roll-copy] > span").first();
  const { shift, lineHeight } = await word.evaluate((el) => ({
    shift: new DOMMatrixReadOnly(getComputedStyle(el).transform).f,
    lineHeight: (el as HTMLElement).offsetHeight,
  }));
  expect(shift).toBeCloseTo(-lineHeight, 0);
  const after = (await pill.boundingBox())!;
  expect(after.width).toBeCloseTo(box.width, 0);
  await page.mouse.move(0, 0);
  await expect(link).toHaveAttribute("data-state", "rest");
});

test("reduced motion: no roll, no rolling copy", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await gotoHydrated(page, URL);
  const link = page.getByRole("link", { name: "Explore the lamp" });
  await expect(link.locator("[data-roll-copy]")).toHaveCount(0);
  const box = (await link.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await expect(link).toHaveAttribute("data-state", "rest");
});

for (const scheme of ["light", "dark"] as const) {
  test(`screenshot ${scheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
    await gotoHydrated(page, URL);
    await expect(page.getByRole("main")).toHaveScreenshot(`discover-button-${scheme}.png`);
  });
}
