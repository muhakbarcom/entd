import { test, expect } from "@playwright/test";
import { pathToFileURL } from "node:url";
test.use({ channel: "chrome" });
test.beforeEach(async ({ page }) => {
  await page.context().setOffline(true);
  await page.goto(pathToFileURL("dist/components.html").href);
});
test("catalog filters and code", async ({ page }) => {
  const cards = page.locator(".example:visible");
  await expect(cards).toHaveCount(27);
  await page.screenshot({ path: "test-results/catalog.png" });
  await page.getByRole("button", { name: "Forms", exact: true }).click();
  await expect(cards).toHaveCount(6);
  const search = page.locator("#find-component");
  await search.fill("unknownzz");
  await page.locator("#reset-filter").click();
  await search.fill("tooltips");
  await expect(cards).toHaveCount(1);
  await page.getByLabel("Tooltips code").click();
  await expect(cards.locator("pre")).toContainText("aria-describedby");
  await page.evaluate(() =>
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: async (text) => (window.copied = text) },
    }),
  );
  await page.getByLabel("Copy Tooltips").click();
  expect(await page.evaluate(() => window.copied)).toContain('role="tooltip"');
});
test("keyboard, forms and table", async ({ page }) => {
  await page.locator(".tabs [role=tab]").first().focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#team-panel")).toBeVisible();
  await page.locator(".dropdown summary").click();
  await page.keyboard.press("Escape");
  await expect(page.locator(".dropdown-list")).toBeHidden();
  await page.locator(".tip button").focus();
  await expect(page.locator("[role=tooltip]")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("[role=tooltip]")).toBeHidden();
  await page.getByText("Validate email", { exact: true }).click();
  await expect(page.locator(".error")).toBeVisible();
  await page.locator("[type=email]").fill("test@example.com");
  await page.getByText("Validate email", { exact: true }).click();
  await expect(page.locator(".entd-toast")).toHaveText("Email format is valid");
  const table = page.locator("#data-tables");
  await table.getByText("Sessions", { exact: true }).click();
  await expect(table.locator("tbody tr").first()).toContainText("Alex");
  await table.getByLabel("Next page").click();
  await expect(table.locator("tbody tr:visible")).toHaveCount(2);
  await table.locator("input").fill("none");
  await expect(table.locator(".empty")).toBeVisible();
  await table.locator("input").fill("sofia");
  await expect(table.locator("tbody tr:visible")).toHaveCount(1);
});
test("standalone Core snippets", async ({ page }) => {
  const html = await page.locator(".example pre").allTextContents();

  await page.goto("about:blank");
  await page.setContent("<body>" + html.join("") + "</body>");
  await page.addStyleTag({ path: "dist/assets/entd.css" });
  await page.addScriptTag({ path: "dist/assets/entd.js" });
  await page.getByRole("tab", { name: "Team" }).click();
  await expect(page.locator("#team-panel")).toBeVisible();
  await page.locator('[data-entd-pages="2"]').getByLabel("Next page").click();
  await expect(page.getByText("03 · Wedding album")).toBeVisible();
  await page.getByText("Open modal", { exact: true }).click();
  await expect(page.locator("dialog")).toBeVisible();
});
test("mobile dark layout", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.locator("[data-entd-toggle=theme]").click();
  await page.screenshot({ path: "test-results/catalog-mobile.png" });
  expect(
    await page
      .locator(".example")
      .evaluateAll((cards) =>
        cards.filter((c) => c.scrollWidth > c.clientWidth + 1).map((c) => c.id),
      ),
  ).toEqual([]);
});
