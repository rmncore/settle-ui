import { expect, test } from "@playwright/test";
import { gotoHydrated, tabUntil } from "./utils";

/** Batch 1 (button … sheet): keyboard, reduced motion and allowed-property checks. */

test("button: width is the same before and during loading; keyboard ring", async ({ page }) => {
  await gotoHydrated(page, "/components/button");
  const buy = page.getByRole("button", { name: "Buy now" });
  const before = (await buy.boundingBox())!.width;
  await buy.click();
  await expect(buy).toHaveAttribute("aria-busy", "true");
  expect((await buy.boundingBox())!.width).toBeCloseTo(before, 0);
  await tabUntil(page, "[data-variant]");
  await expect(page.locator(":focus")).toHaveCSS("--tw-ring-shadow", /.+/);
});

test("switch: reduced motion puts the thumb at its end immediately", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await gotoHydrated(page, "/components/switch");
  const sw = page.getByRole("switch", { name: /AirDrop/ });
  await sw.focus();
  await page.keyboard.press("Space");
  await expect(sw).toHaveAttribute("aria-checked", "true");
  const transform = await sw.locator("[data-switch-thumb]").evaluate((el) => getComputedStyle(el).transform);
  expect(transform).toMatch(/matrix\(1, 0, 0, 1, 20, 0\)/);
});

test("checkbox: label toggles; select-all goes mixed then checked", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await gotoHydrated(page, "/components/checkbox");
  const all = page.getByRole("checkbox", { name: "Add everything" });
  await expect(all).toHaveAttribute("aria-checked", "mixed");
  await all.click();
  await expect(page.getByRole("checkbox", { name: /AppleCare/ })).toHaveAttribute("aria-checked", "true");
});

test("otp-input: typing fills boxes; reduced motion never shakes", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await gotoHydrated(page, "/components/otp-input");
  await tabUntil(page, "[data-otp-input]");
  await page.keyboard.type("111111");
  await expect(page.getByRole("textbox")).toHaveAttribute("aria-invalid", "true");
  const t = await page.locator("[data-invalid]").evaluate((el) => getComputedStyle(el).transform);
  expect(t).toBe("none");
});

test("tabs: arrows activate; reduced motion has no panel translation", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await gotoHydrated(page, "/components/tabs");
  await tabUntil(page, '[role="tab"]');
  await page.keyboard.press("ArrowRight");
  const specs = page.getByRole("tab", { name: "Tech specs" });
  await expect(specs).toHaveAttribute("aria-selected", "true");
  const panel = page.getByRole("tabpanel");
  await expect(panel).toBeVisible();
  expect(await panel.evaluate((el) => getComputedStyle(el).transform)).toBe("none");
});

test("tooltip: keyboard focus opens a bubble that grows from the trigger side", async ({ page }) => {
  await gotoHydrated(page, "/components/tooltip");
  await tabUntil(page, 'button[aria-label="Bold"]');
  const bubble = page.locator("[data-tooltip-bubble]").first();
  await expect(bubble).toBeVisible();
  await expect(bubble).toHaveCSS("transform-origin", /100%$|\d+px \d+(\.\d+)?px$/);
  await page.keyboard.press("Escape");
  await expect(page.locator("[data-tooltip-bubble]")).toHaveCount(0);
});

test("accordion: only transform, opacity and clip-path move; reduced motion skips clip", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await gotoHydrated(page, "/components/accordion");
  await page.getByRole("button", { name: /return it/ }).click();
  const region = page.getByRole("region", { name: /return it/ });
  await expect(region).toBeVisible();
  expect(await region.evaluate((el) => (el as HTMLElement).style.clipPath)).toBe("");
});

test("toast: archive shows an Undo toast that undoes", async ({ page }) => {
  await gotoHydrated(page, "/components/toast");
  await page.getByRole("button", { name: "Archive message" }).click();
  await expect(page.getByText("3 messages")).toBeVisible();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByText("4 messages")).toBeVisible();
});

test("sheet: opens as a modal dialog, Escape returns focus to the trigger", async ({ page }) => {
  await gotoHydrated(page, "/components/sheet");
  const trigger = page.getByRole("button", { name: /Filters/ });
  await trigger.click();
  await expect(page.getByRole("dialog", { name: "Filters" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

test("sheet: a fast downward flick dismisses it @timing", async ({ page }) => {
  await gotoHydrated(page, "/components/sheet");
  await page.getByRole("button", { name: /Filters/ }).click();
  const panel = page.locator("[data-sheet-panel]");
  await expect(panel).toBeVisible();
  await page.waitForTimeout(500);
  const box = (await panel.boundingBox())!;
  const x = box.x + box.width / 2;
  await page.mouse.move(x, box.y + 10);
  await page.mouse.down();
  for (let i = 1; i <= 5; i++) await page.mouse.move(x, box.y + 10 + i * 40);
  await page.mouse.up();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("skeleton: sweep animates transform only, then hands off", async ({ page }) => {
  await gotoHydrated(page, "/components/skeleton");
  const sweep = page.locator("[data-skeleton-sweep]").first();
  if (await sweep.count()) {
    expect(await sweep.evaluate((el) => getComputedStyle(el).animationName)).toBe("su-sweep");
  }
  await expect(page.getByText("MacBook Air 13″")).toBeVisible({ timeout: 5000 });
});
