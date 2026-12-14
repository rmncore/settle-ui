import { expect, test, type Page } from "@playwright/test";
import { gotoHydrated } from "./utils";

const URL = "/components/swipe-stack";

const topCard = (page: Page) => page.locator('[data-swipe-card][data-depth="0"] [data-swipe-drag]').last();
const topName = (page: Page) => page.getByRole("group", { name: "New arrivals" }).getByRole("heading");

async function drag(page: Page, dx: number, steps: number) {
  const box = (await topCard(page).boundingBox())!;
  const y = box.y + box.height / 2;
  const x = box.x + box.width / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + dx, y, { steps });
  await page.mouse.up();
}

test("a fast short fling dismisses the card @timing", async ({ page }) => {
  await gotoHydrated(page, URL);
  await expect(topName(page)).toHaveText("Fjord Lamp");
  await drag(page, 70, 2);
  await expect(topName(page)).toHaveText("Alder Chair");
});

test("a slow short drag springs back @timing", async ({ page }) => {
  await gotoHydrated(page, URL);
  await drag(page, 60, 30);
  await page.waitForTimeout(800);
  await expect(topName(page)).toHaveText("Fjord Lamp");
  const x = await topCard(page).evaluate((el) => new DOMMatrixReadOnly(getComputedStyle(el).transform).e);
  expect(x).toBeCloseTo(0, 0);
});

test("keyboard: arrows sort and z undoes", async ({ page }) => {
  await gotoHydrated(page, URL);
  await page.getByRole("group", { name: "New arrivals" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("status")).toHaveText("Save: Fjord Lamp. 4 left.");
  await page.keyboard.press("z");
  await expect(topName(page)).toHaveText("Fjord Lamp");
});

test("reduced motion: dragging does not move the card", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await gotoHydrated(page, URL);
  const before = (await topCard(page).boundingBox())!;
  const x = before.x + before.width / 2;
  const y = before.y + before.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 120, y, { steps: 10 });
  const during = (await topCard(page).boundingBox())!;
  await page.mouse.up();
  expect(during.x).toBeCloseTo(before.x, 0);
});

for (const scheme of ["light", "dark"] as const) {
  test(`screenshot ${scheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
    await gotoHydrated(page, URL);
    await expect(page.getByRole("main")).toHaveScreenshot(`swipe-stack-${scheme}.png`);
  });
}
