import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "on-first-retry",
  },
  expect: {
    toHaveScreenshot: { maxDiffPixelRatio: 0.01, animations: "disabled" },
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] }, grepInvert: /@timing/ },
    // Gesture tests that measure release velocity or spring lag read wrong under parallel CPU
    // load. They run after the main suite, one at a time.
    {
      name: "timing",
      use: { ...devices["Desktop Chrome"] },
      grep: /@timing/,
      dependencies: ["chromium"],
      fullyParallel: false,
    },
  ],
  webServer: {
    // The site is a static export (Cloudflare Pages), so serve out/ instead of `next start`.
    command: `npx next build && node e2e/serve-static.mjs out ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    // A cold production build takes ~4–5 minutes on slower machines.
    timeout: 600_000,
  },
});
