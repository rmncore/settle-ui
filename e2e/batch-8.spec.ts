import { expect, test } from "@playwright/test";
import { gotoHydrated, tabUntil } from "./utils";

/** Batch 8 (AI and activity). */

const SCREENSHOTS: { slug: string; ready?: (page: import("@playwright/test").Page) => Promise<void> }[] = [
  { slug: "prompt-input" },
  { slug: "model-picker" },
  {
    slug: "ai-response",
    ready: (page) => expect(page.getByRole("article")).toHaveAttribute("aria-busy", "false", { timeout: 20000 }),
  },
  { slug: "chat" },
  {
    slug: "agent-activity",
    ready: (page) => expect(page.getByRole("button", { name: /Found 3 itineraries/ })).toBeVisible({ timeout: 20000 }),
  },
  { slug: "activity-feed" },
  { slug: "interactive-timeline" },
  { slug: "recovery-ledger" },
  { slug: "dependency-trace" },
  { slug: "schedule-planner" },
];

for (const scheme of ["light", "dark"] as const) {
  for (const { slug, ready } of SCREENSHOTS) {
    test(`${slug}: screenshot (${scheme})`, async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
      await gotoHydrated(page, `/components/${slug}`);
      await ready?.(page);
      await expect(page.locator("main")).toHaveScreenshot(`${slug}-${scheme}.png`);
    });
  }
}

test("prompt-input: grows with the text, stops at maxRows; Enter sends and Send becomes Stop", async ({ page }) => {
  await gotoHydrated(page, "/components/prompt-input");
  const box = page.getByRole("textbox", { name: "Message" });
  const h1 = (await box.boundingBox())!.height;
  await box.fill("one\ntwo\nthree");
  const h3 = (await box.boundingBox())!.height;
  expect(h3).toBeGreaterThan(h1 * 2.5);
  await box.fill(Array.from({ length: 20 }, (_, i) => `line ${i}`).join("\n"));
  expect((await box.boundingBox())!.height).toBeLessThanOrEqual(8 * 24 + 1);
  await box.fill("What does clause 9.2 say?");
  await box.press("Enter");
  await expect(page.getByRole("button", { name: "Stop response" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Send message" })).toBeVisible({ timeout: 5000 });
});

test("prompt-input: reduced motion swaps the send icon without transforms", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await gotoHydrated(page, "/components/prompt-input");
  await page.getByRole("textbox", { name: "Message" }).fill("Hello");
  await page.getByRole("textbox", { name: "Message" }).press("Enter");
  const icon = page.locator('[data-prompt-send="stop"] > span');
  await expect(icon).toHaveCount(1);
  expect(await icon.evaluate((el) => getComputedStyle(el).transform)).toBe("none");
});

test("model-picker: keyboard open, move, choose; the trigger shows the new name", async ({ page }) => {
  await gotoHydrated(page, "/components/model-picker");
  await tabUntil(page, '[aria-haspopup="listbox"]');
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("listbox", { name: "Model" })).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("listbox")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Model: Swift 3" })).toBeFocused();
});

test("ai-response: streams, then announces completion; new words animate only opacity and filter", async ({ page }) => {
  await gotoHydrated(page, "/components/ai-response");
  const article = page.getByRole("article");
  await expect(article).toHaveAttribute("aria-busy", "true");
  const word = page.locator('[data-ai-word="new"]').first();
  await expect(word).toBeAttached({ timeout: 5000 });
  const anim = await word.evaluate((el) => getComputedStyle(el).animationName);
  expect(anim).toBe("su-word-in");
  await expect(article).toHaveAttribute("aria-busy", "false", { timeout: 15000 });
  await expect(page.getByRole("status").filter({ hasText: "Response complete" })).toBeAttached();
  await expect(page.getByRole("button", { name: "Copy response" })).toBeVisible();
});

test("chat: scrolled up, a new reply waits behind Jump to latest", async ({ page }) => {
  await gotoHydrated(page, "/components/chat");
  const log = page.getByRole("log");
  await page.getByRole("textbox", { name: "Message" }).fill("What about my deposit?");
  await page.getByRole("textbox", { name: "Message" }).press("Enter");
  await expect(page.getByRole("article", { name: "You" }).last()).toContainText("deposit");
  // Scroll up before the reply arrives (it lands after ~900ms).
  await log.evaluate((el) => el.scrollTo({ top: 0 }));
  await log.dispatchEvent("scroll");
  const pill = page.getByRole("button", { name: "Jump to latest" });
  await expect(pill).toBeVisible({ timeout: 5000 });
  await pill.click();
  await expect(pill).toHaveCount(0, { timeout: 5000 });
  await expect
    .poll(() => log.evaluate((el) => el.scrollHeight - el.scrollTop - el.clientHeight))
    .toBeLessThan(80);
});

test("chat: reduced motion enters messages without transforms", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await gotoHydrated(page, "/components/chat");
  await page.getByRole("textbox", { name: "Message" }).fill("Can I keep a cat?");
  await page.getByRole("textbox", { name: "Message" }).press("Enter");
  const mine = page.getByRole("article", { name: "You" }).last();
  await expect(mine).toContainText("cat");
  expect(await mine.evaluate((el) => getComputedStyle(el).transform)).toBe("none");
});

test("agent-activity: steps advance and the list folds into the summary", async ({ page }) => {
  await gotoHydrated(page, "/components/agent-activity");
  await expect(page.locator('[aria-current="step"]')).toHaveCount(1);
  const header = page.getByRole("button", { name: /Found 3 itineraries/ });
  await expect(header).toBeVisible({ timeout: 15000 });
  await expect(header).toHaveAttribute("aria-expanded", "false");
  await header.click();
  await expect(page.locator("[data-step-status=done]")).toHaveCount(5);
});

test("activity-feed: scrolled down, new activity is held behind the pill", async ({ page }) => {
  await gotoHydrated(page, "/components/activity-feed");
  const scroller = page.locator("[data-feed-scroller]");
  await scroller.evaluate((el) => (el.scrollTop = el.scrollHeight));
  await scroller.dispatchEvent("scroll");
  await page.getByRole("button", { name: "Simulate new activity" }).click();
  const pill = page.getByRole("button", { name: "1 new update" });
  await expect(pill).toBeVisible();
  await expect(page.getByText("Looks great on the slow 3G profile too.")).toHaveCount(0);
  await pill.click();
  await expect(page.getByText("Looks great on the slow 3G profile too.")).toBeVisible();
});

test("interactive-timeline: a drag to the left selects a later year", async ({ page }) => {
  await gotoHydrated(page, "/components/interactive-timeline");
  // Far dates sit outside the masked viewport, so get to the first one by keyboard.
  await page.locator('[role="tab"][aria-selected="true"]').focus();
  await page.keyboard.press("Home");
  await expect(page.getByRole("tab", { name: "2014" })).toHaveAttribute("aria-selected", "true");
  const viewport = page.locator("[data-timeline-viewport]");
  const box = (await viewport.boundingBox())!;
  const y = box.y + box.height / 2;
  await page.mouse.move(box.x + box.width / 2, y);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 - 320, y, { steps: 16 });
  await page.mouse.up();
  await expect(page.getByRole("tab", { name: "2014" })).toHaveAttribute("aria-selected", "false");
  await expect(page.getByRole("tabpanel")).not.toContainText("railway arch");
});

test("recovery-ledger: reduced motion restores without transforms; purge needs two presses", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await gotoHydrated(page, "/components/recovery-ledger");
  await page.getByRole("button", { name: "Restore Q3 revenue forecast.xlsx" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Restored Q3 revenue forecast.xlsx" })).toBeAttached();
  const rows = page.locator("[data-ledger-entry]");
  for (const t of await rows.evaluateAll((els) => els.map((el) => getComputedStyle(el).transform))) {
    expect(t).toBe("none");
  }
  await page.getByRole("button", { name: "Delete Brand refresh 2026 for good" }).click();
  await page.getByRole("button", { name: "Confirm: delete Brand refresh 2026 for good" }).click();
  await expect(rows.filter({ hasText: "Brand refresh 2026" })).toHaveCount(0);
});

test("dependency-trace: hovering a service draws accent edges and dims the rest", async ({ page }) => {
  await gotoHydrated(page, "/components/dependency-trace");
  await page.locator('[data-trace-node="search"]').hover();
  await expect(page.locator("[data-trace-edge]").first()).toBeAttached();
  await expect
    .poll(() => page.locator('[data-trace-node="payments"]').evaluate((el) => Number(getComputedStyle(el).opacity)))
    .toBeLessThan(0.5);
  await expect(page.getByText(/search relies on 1 service/)).toBeVisible();
});

test("schedule-planner: a mouse drag moves an event, and only transform changes while dragging", async ({ page }) => {
  await gotoHydrated(page, "/components/schedule-planner");
  const block = page.locator('[data-planner-event="lunch"]');
  const box = (await block.boundingBox())!;
  const before = await block.evaluate((el) => ({ top: el.style.top, left: el.style.insetInlineStart }));
  await page.mouse.move(box.x + box.width / 2, box.y + 8);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2, box.y + 8 + 56, { steps: 10 });
  const during = await block.evaluate((el) => ({ top: el.style.top, left: el.style.insetInlineStart, transform: el.style.transform }));
  expect(during.top).toBe(before.top);
  expect(during.left).toBe(before.left);
  expect(during.transform).toContain("translateY");
  await expect(page.locator("[data-planner-ghost]")).toBeVisible();
  await page.mouse.up();
  await expect(page.getByRole("button", { name: "Lunch with Priya, Wed 16, 13:30 to 14:30" })).toBeVisible();
  await expect(page.getByRole("status").filter({ hasText: "Moved Lunch with Priya" })).toBeAttached();
});
