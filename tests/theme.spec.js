import { test, expect } from "@playwright/test";
import { pathToFileURL } from "node:url";
import { readdirSync } from "node:fs";
test.use({ channel: "chrome" });
const go = (page, id) => page.goto(pathToFileURL("dist/" + id + ".html").href);
test.beforeEach(async ({ page }) => {
  await page.context().setOffline(true);
  page.setDefaultTimeout(4000);
});
test("customizer, system appearance and reset", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 950 });
  await go(page, "index");
  const opener = page.locator("header .open-theme");
  const panel = page.locator("#customizer");
  const choose = (name) =>
    panel.getByRole("button", { name, exact: true }).click();
  await opener.click();
  for (const name of ["Teal", "Midnight", "Compact", "Round"])
    await choose(name);
  await page.screenshot({ path: "test-results/customizer.png" });
  await page.keyboard.press("Escape");
  await expect(opener).toBeFocused();
  await page.reload();
  const root = page.locator("html");
  await expect(root).toHaveAttribute("data-accent", "teal");
  await expect(root).toHaveAttribute("data-sidebar", "midnight");
  await expect(root).toHaveAttribute("data-density", "compact");
  await expect(root).toHaveAttribute("data-corners", "round");
  await page.locator('aside a[href="settings.html"]').click();
  await expect(root).toHaveAttribute("data-accent", "teal");
  await page.locator("main .open-theme").click();
  await choose("System");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(root).toHaveAttribute("data-theme", "dark");
  await page.emulateMedia({ colorScheme: "light" });
  await expect(root).toHaveAttribute("data-theme", "light");
  await choose("Done");
  await expect(page.locator("select[name=theme]")).toHaveValue("system");
  await page.locator("[data-entd-toggle=theme]").click();
  await expect(page.locator("select[name=theme]")).toHaveValue("dark");
  await opener.click();
  await choose("Reset");
  await choose("Done");
  await expect(page.locator("select[name=theme]")).toHaveValue("light");
  await expect(root).toHaveAttribute("data-accent", "indigo");
  await expect(root).toHaveAttribute("data-sidebar", "classic");
});
test("compact dark theme on every mobile layout", async ({ page }) => {
  test.setTimeout(90000);
  await page.setViewportSize({ width: 320, height: 690 });
  await go(page, "login");
  await page.locator(".open-theme").click();
  const panel = page.locator("#customizer");
  for (const name of ["Dark", "Blue", "Compact", "Square", "Tinted"])
    await panel.getByRole("button", { name, exact: true }).click();
  await page.screenshot({ path: "test-results/mobile-theme.png" });
  await panel.getByText("Done").click();
  const errors = [];
  for (const file of readdirSync("dist").filter((f) => f.endsWith(".html"))) {
    await go(page, file.slice(0, -5));
    const state = await page.evaluate(() => [
      document.documentElement.scrollWidth,
      document.documentElement.dataset.theme,
      document.querySelectorAll(".open-theme").length,
    ]);
    if (state[0] > 320 || state[1] !== "dark" || !state[2])
      errors.push([file, state]);
  }
  expect(errors).toEqual([]);
});
