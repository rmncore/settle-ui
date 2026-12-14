import { expect, test } from "@playwright/test";
import { registry } from "../src/registry";
import { gotoHydrated, tabUntil } from "./utils";

test.describe("catalogue", () => {
  test("lists every registry entry with a link to its demo", async ({ page }) => {
    await gotoHydrated(page, "/components");
    const main = page.getByRole("main");
    for (const entry of registry) {
      await expect(main.locator(`a[href="/components/${entry.slug}"]`)).toHaveCount(1);
    }
  });

  test("filters by category with the keyboard and keeps the choice in the URL", async ({ page }) => {
    await gotoHydrated(page, "/components");
    const groups = page.locator("section[data-category]");
    const total = await groups.count();
    expect(total).toBeGreaterThan(1);

    await tabUntil(page, 'input[type="radio"]');
    await expect(page.getByRole("radio", { name: /^All/ })).toBeFocused();
    await page.keyboard.press("ArrowRight");

    const first = registry[0].category;
    await expect(groups).toHaveCount(1);
    await expect(groups.first()).toHaveAttribute("data-category", first);
    await expect(page).toHaveURL(new RegExp(`category=${first}`));
    const expected = registry.filter((e) => e.category === first).length;
    await expect(page.getByRole("status")).toHaveText(`${expected} ${expected === 1 ? "component" : "components"}`);

    await page.keyboard.press("ArrowLeft");
    await expect(groups).toHaveCount(total);
    await expect(page).not.toHaveURL(/category=/);
  });

  test("deep link opens the filtered list", async ({ page }) => {
    await gotoHydrated(page, "/components?category=text");
    await expect(page.locator("section[data-category]")).toHaveCount(1);
    await expect(page.getByRole("radio", { name: /^Text/ })).toBeChecked();
  });

  test("mounts no live previews", async ({ page }) => {
    await gotoHydrated(page, "/components");
    await expect(page.locator("main article, main canvas")).toHaveCount(0);
  });
});
