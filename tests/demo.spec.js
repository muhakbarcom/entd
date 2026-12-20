import { test, expect } from "@playwright/test";
import { pathToFileURL } from "node:url";
test.use({ channel: "chrome" });
for (const width of [320, 768, 1024, 1440])
  test("offline " + width, async ({ page }) => {
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("requestfailed", (r) => errors.push(r.url()));
    await page.setViewportSize({ width, height: 950 });
    await page.context().setOffline(true);
    await page.goto(pathToFileURL("dist/index.html").href);
    await expect(page.locator("#graph svg")).toBeVisible();
    await expect(page.locator("header svg").first()).toBeVisible();
    if (width === 1440)
      await page.screenshot({ path: "test-results/dashboard.png" });
    await page.locator("#year").selectOption({ index: 1 });
    await expect(page.locator("#current")).toHaveText(
      await page.locator("#year").inputValue(),
    );
    for (const [index, count] of [
      [2, 12],
      [0, 6],
      [1, 6],
    ]) {
      await page.locator(".segments button").nth(index).click();
      await expect(page.locator("#graph circle")).toHaveCount(count);
      expect(
        await page
          .locator("#graph")
          .evaluate((el) => el.scrollWidth <= el.clientWidth),
      ).toBeTruthy();
    }
    await page.locator("#channels button").last().click();
    await expect(page.locator("tbody tr")).toHaveCount(1);
    await expect(page.locator("tbody")).toContainText("Cancelled");
    await page.locator("#clear").click();
    await expect(page.locator("tbody tr")).toHaveCount(5);
    const check = async () =>
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(width);
    await check();
    await page.locator("[data-entd-toggle=theme]").click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    for (const name of ["Orders", "Components", "Blank page"]) {
      if (width < 1024) await page.locator("#menu").click();
      await page.getByRole("link", { name, exact: true }).click();
      await expect(page.locator("h1")).toHaveText(name);
      await check();
      if (name === "Orders") {
        const search = page.getByRole("searchbox");
        await search.fill("xyz");
        await expect(page.locator("#export")).toBeDisabled();
        await search.fill("Sofia");
        await expect(page.locator("tbody tr")).toHaveCount(1);
        const download = page.waitForEvent("download");
        await page.locator("#export").click();
        expect((await download).suggestedFilename()).toBe("entd-orders.csv");
      }
      if (name === "Components") {
        await page.getByText("Open modal", { exact: true }).click();
        await expect(page.locator("#example")).toBeVisible();
        await page.keyboard.press("Escape");
        await expect(page.locator("#example")).toBeHidden();
        await page.getByText("Show toast", { exact: true }).click();
        await expect(page.getByRole("status")).toHaveText("Changes saved");
      }
    }
    expect(errors).toEqual([]);
  });
