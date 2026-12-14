import type { Page } from "@playwright/test";

/**
 * Navigate and wait until React has hydrated (see app/hydration-marker.tsx).
 * The site is dark-first with a stored theme choice; this stores the theme that
 * matches the emulated `prefers-color-scheme`, so `emulateMedia({ colorScheme })`
 * still decides which theme a test sees.
 */
export async function gotoHydrated(page: Page, url: string) {
  const light = await page.evaluate(() => matchMedia("(prefers-color-scheme: light)").matches);
  await page.addInitScript((theme) => {
    try {
      localStorage.setItem("su-theme", theme);
    } catch {
      // Storage unavailable: the page falls back to dark.
    }
  }, light ? "light" : "dark");
  await page.goto(url);
  await page.locator("html[data-hydrated]").waitFor({ state: "attached" });
  // Media-query hooks (reduced motion, hover) re-render once after hydration with the real
  // client values; let that commit land before the test interacts.
  await page.evaluate(
    () => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
  );
}

/** Press Tab until `predicate` holds for the focused element (max `limit` presses). */
export async function tabUntil(page: Page, selector: string, limit = 12) {
  for (let i = 0; i < limit; i++) {
    await page.keyboard.press("Tab");
    if (await page.evaluate((s) => document.activeElement?.matches(s) ?? false, selector)) return;
  }
  throw new Error(`Focus never reached ${selector}`);
}
