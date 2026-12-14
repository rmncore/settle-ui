import { expect, test } from "@playwright/test";
import { gotoHydrated, tabUntil } from "./utils";

/** Batch 7 (app blocks). */

test("earnings: keyboard scrubs the bars and Escape returns to the total; highlight uses transform", async ({ page }) => {
  await gotoHydrated(page, "/components/earnings");
  const slider = page.getByRole("slider", { name: "Earnings by day" });
  await tabUntil(page, '[role="slider"]');
  await expect(slider).toHaveAttribute("aria-valuetext", "Total this week: $15,218");
  await page.keyboard.press("ArrowLeft");
  await expect(slider).toHaveAttribute("aria-valuetext", "Saturday, Dec 12: $3,415");
  await expect(page.locator("[data-earnings-label]", { hasText: "Saturday, Dec 12" })).toBeVisible();
  const style = (await page.locator("[data-earnings-highlight]").getAttribute("style")) ?? "";
  expect(style).toMatch(/transform/);
  expect(style).not.toMatch(/(^|;)\s*(left|margin)/);
  await page.keyboard.press("Escape");
  await expect(slider).toHaveAttribute("aria-valuetext", "Total this week: $15,218");
});

test("traffic-card: segments move by transform when the range changes", async ({ page }) => {
  await gotoHydrated(page, "/components/traffic-card");
  const direct = page.locator('[data-traffic-segment="direct"]');
  const before = await direct.evaluate((el) => getComputedStyle(el).transform);
  await page.getByRole("radio", { name: "7D" }).click();
  await expect(page.getByRole("status")).toHaveText("Showing 7D");
  await expect.poll(() => direct.evaluate((el) => getComputedStyle(el).transform)).not.toBe(before);
  const inline = (await direct.getAttribute("style")) ?? "";
  expect(inline).not.toMatch(/(^|;)\s*(width|left)\s*:/);
});

test("wallet-card: turns over and back by keyboard; reduced motion has no 3D turn", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await gotoHydrated(page, "/components/wallet-card");
  await page.getByRole("button", { name: "Card details" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText("09/29")).toBeVisible();
  const transform = await page.locator("[data-wallet-flip]").evaluate((el) => getComputedStyle(el).transform);
  expect(transform === "none" || /^matrix\(1, 0, 0, 1/.test(transform)).toBe(true);
  await page.getByRole("button", { name: "Show front" }).press("Enter");
  await expect(page.locator("[data-wallet-back]")).toHaveAttribute("inert", "");
});

test("wallet-pouch: keyboard opens, picks a card, Escape returns focus", async ({ page }) => {
  await gotoHydrated(page, "/components/wallet-pouch");
  await tabUntil(page, '[aria-controls][aria-expanded]');
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: /Everyday/ })).toBeFocused();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(page.locator("[data-pouch-total]")).toContainText("$18,240.50");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Show cards" })).toBeFocused();
});

test("profile-card: following keeps the button width and rolls the count", async ({ page }) => {
  await gotoHydrated(page, "/components/profile-card");
  const button = page.getByRole("button", { name: "Follow Mira Okafor" });
  const before = (await button.boundingBox())!.width;
  await button.click();
  await expect(button).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator('[data-profile-stat="Followers"] .sr-only')).toHaveText("2,319");
  expect((await button.boundingBox())!.width).toBe(before);
});

test("pricing: switching billing changes prices without changing card heights", async ({ page }) => {
  await gotoHydrated(page, "/components/pricing");
  const team = page.locator('[data-plan="team"]');
  const height = (await team.boundingBox())!.height;
  await page.getByRole("radio", { name: "Monthly" }).click();
  await expect(team.locator("[data-plan-price] .sr-only")).toHaveText("$15");
  await expect(team.getByText("per month, billed monthly")).toBeVisible();
  expect((await team.boundingBox())!.height).toBe(height);
});

test("faq: search filters and the remaining question opens by keyboard", async ({ page }) => {
  await gotoHydrated(page, "/components/faq");
  await page.getByRole("searchbox", { name: "Search questions" }).fill("saml");
  await expect(page.locator("[data-faq-item]")).toHaveCount(1);
  await expect(page.getByRole("status")).toHaveText("1 question");
  const trigger = page.getByRole("button", { name: "Do you support single sign-on?" });
  await trigger.focus();
  await page.keyboard.press("Enter");
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
});

test("login: keyboard-only failure then success", async ({ page }) => {
  await gotoHydrated(page, "/components/login");
  await page.getByLabel("Email").fill("mira@fieldwork.app");
  await page.getByLabel("Password", { exact: true }).fill("nope");
  await page.keyboard.press("Enter");
  await expect(page.locator("[data-login-error]")).toHaveText("That email and password don't match.");
  await page.getByLabel("Password", { exact: true }).fill("fieldwork");
  await expect(page.locator("[data-login-error]")).toHaveCount(0);
  await page.keyboard.press("Enter");
  await expect(page.locator('button[data-status="success"]')).toBeVisible({ timeout: 5000 });
});

test("sign-up: the meter fills with transforms; reduced motion uses opacity", async ({ page }) => {
  await gotoHydrated(page, "/components/sign-up");
  await page.getByLabel("Password", { exact: true }).fill("abcdefgH1!");
  await expect(page.locator("[data-strength]")).toHaveAttribute("data-strength", "4");
  await expect
    .poll(() => page.locator("[data-meter-segment]").last().evaluate((el) => getComputedStyle(el).transform))
    .toMatch(/^(none|matrix\(1, 0, 0, 1, 0, 0\))$/);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await gotoHydrated(page, "/components/sign-up");
  await page.getByLabel("Password", { exact: true }).fill("abc");
  await page.waitForTimeout(300);
  const transforms = await page.locator("[data-meter-segment]").evaluateAll((els) => els.map((el) => getComputedStyle(el).transform));
  expect(transforms.every((t) => t === "none")).toBe(true);
});

test("payment-status: the card keeps one height from processing to success and to decline", async ({ page }) => {
  await gotoHydrated(page, "/components/payment-status");
  const card = page.locator("section[data-status]");
  const processing = (await card.boundingBox())!.height;
  await expect(card).toHaveAttribute("data-status", "succeeded", { timeout: 5000 });
  await expect(page.getByText("NW-30871")).toBeVisible();
  expect((await card.boundingBox())!.height).toBe(processing);
  await page.getByRole("radio", { name: "Decline" }).click();
  await expect(card).toHaveAttribute("data-status", "failed", { timeout: 5000 });
  await expect(page.getByRole("button", { name: "Try again" })).toBeVisible();
  expect((await card.boundingBox())!.height).toBe(processing);
});

for (const scheme of ["light", "dark"] as const) {
  for (const slug of ["earnings", "traffic-card", "wallet-card", "wallet-pouch", "profile-card", "pricing", "faq", "login", "sign-up", "payment-status"]) {
    test(`screenshot ${slug} ${scheme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
      await gotoHydrated(page, `/components/${slug}`);
      if (slug === "payment-status") await expect(page.locator("section[data-status]")).toHaveAttribute("data-status", "succeeded", { timeout: 5000 });
      await expect(page.locator("main")).toHaveScreenshot(`${slug}-${scheme}.png`);
    });
  }
}
