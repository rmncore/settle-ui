import { expect, test, type Page } from "@playwright/test";
import { gotoHydrated } from "./utils";

const URL = "/components/split-showcase";

const activeIndex = (page: Page) =>
  page.locator("[data-split-item][data-active]").getAttribute("data-index").then(Number);

const scrollItemToMiddle = (page: Page, index: number) =>
  page.locator(`[data-split-item][data-index="${index}"]`).evaluate((el) => {
    const rect = el.getBoundingClientRect();
    window.scrollBy(0, rect.top + rect.height / 2 - window.innerHeight / 2);
  });

test("scrolling swaps the active feature in order and back", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await gotoHydrated(page, URL);
  expect(await activeIndex(page)).toBe(0);

  for (const index of [1, 2, 3, 1]) {
    await scrollItemToMiddle(page, index);
    await expect(page.locator(`[data-split-item][data-index="${index}"]`)).toHaveAttribute("data-active", "");
    await expect(page.locator(`[data-split-layer][data-state="active"]`)).toHaveCount(1);
  }
  // Exactly one layer settles visible.
  await page.waitForTimeout(600);
  const visible = await page
    .locator("[data-split-layer]")
    .evaluateAll((els) => els.filter((el) => Number(getComputedStyle(el).opacity) > 0.5).length);
  expect(visible).toBe(1);
});

test("the stage is sticky while scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await gotoHydrated(page, URL);
  await scrollItemToMiddle(page, 1);
  const a = (await page.locator("[data-split-stage] > div").boundingBox())!;
  await scrollItemToMiddle(page, 2);
  const b = (await page.locator("[data-split-stage] > div").boundingBox())!;
  expect(a.y).toBeCloseTo(0, 0);
  expect(b.y).toBeCloseTo(0, 0);
});

test("media layers animate only opacity, transform and filter", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await gotoHydrated(page, URL);
  await scrollItemToMiddle(page, 1);
  await page.waitForTimeout(60);
  const styles = await page
    .locator("[data-split-layer]")
    .evaluateAll((els) => els.map((el) => el.getAttribute("style") ?? ""));
  for (const style of styles) expect(style).not.toMatch(/(^|;)\s*(width|height|top|left|margin)/);
});

test("narrow: stacks with inline media and no stage", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await gotoHydrated(page, URL);
  await expect(page.locator("[data-split-stage]")).toBeHidden();
  const inline = page.locator("[data-split-inline-media]");
  await expect(inline).toHaveCount(4);
  for (const el of await inline.all()) await expect(el).toBeVisible();
});

test("reduced motion: swaps are opacity-only, no scale or blur", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await gotoHydrated(page, URL);
  await scrollItemToMiddle(page, 2);
  await expect(page.locator('[data-split-item][data-index="2"]')).toHaveAttribute("data-active", "");
  await page.waitForTimeout(80);
  const styles = await page.locator("[data-split-layer]").evaluateAll((els) =>
    els.map((el) => ({ transform: getComputedStyle(el).transform, filter: getComputedStyle(el).filter })),
  );
  for (const s of styles) {
    expect(s.transform).toBe("none");
    expect(s.filter === "none" || s.filter === "blur(0px)").toBe(true);
  }
});

test("features read as headings in document order", async ({ page }) => {
  await gotoHydrated(page, URL);
  const headings = page.locator("[data-split-item] h2");
  await expect(headings).toHaveText([
    "Maps that work without signal.",
    "Notes pinned where they happened.",
    "Every climb, before you reach it.",
    "Back when you said you would be.",
  ]);
});

for (const scheme of ["light", "dark"] as const) {
  test(`screenshot ${scheme}`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
    await gotoHydrated(page, URL);
    await scrollItemToMiddle(page, 1);
    await expect(page.locator('[data-split-item][data-index="1"]')).toHaveAttribute("data-active", "");
    await page.waitForTimeout(400);
    await expect(page).toHaveScreenshot(`split-showcase-${scheme}.png`);
  });
}
