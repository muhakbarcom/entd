import { test, expect } from "@playwright/test";
import { pathToFileURL } from "node:url";
import { readdirSync } from "node:fs";
test.use({ channel: "chrome" });
const go = (page, id) => page.goto(pathToFileURL("dist/" + id + ".html").href);
test.beforeEach(async ({ page }) => {
  await page.context().setOffline(true);
  page.setDefaultTimeout(3500);
});
for (const width of [320, 1440])
  test("offline pages " + width, async ({ page }) => {
    test.setTimeout(90000);
    const files = readdirSync("dist").filter((f) => f.endsWith(".html"));
    const errors = [];
    page.on("pageerror", (e) => errors.push(page.url() + e.message));
    page.on("requestfailed", (r) => errors.push(r.url()));
    await page.setViewportSize({ width, height: 900 });
    for (const file of files) {
      await go(page, file.slice(0, -5));
      const details = await page.evaluate(() => ({
        width: document.documentElement.scrollWidth,
        headings: document.querySelectorAll("h1:not([hidden])").length,
        links: [...document.links]
          .map((a) => a.getAttribute("href"))
          .filter(Boolean)
          .map((url) => url.split("#")[0].split("?")[0])
          .filter(Boolean),
      }));
      if (details.width > width || !details.headings)
        errors.push([file, details.width, details.headings]);
      for (const link of details.links)
        if (!files.includes(link)) errors.push([file, link]);
      if (["analytics.html", "users.html", "login.html"].includes(file))
        await page.screenshot({
          path: "test-results/" + width + file + ".png",
        });
    }
    expect(errors).toEqual([]);
  });
test("directory workflows", async ({ page }) => {
  for (const id of ["users", "products"]) {
    await go(page, id);
    await page.locator('[href="#new"]').click();
    await page.locator("[name=label]").fill("Demo entry");
    await page
      .locator("[name=value]")
      .fill(id === "users" ? "sample@example.com" : "19");
    await page.locator("#editor button").click();
    await expect(page.locator("#name")).toHaveText("Demo entry");
    await page.locator("#edit").click();
    await page.locator("[name=label]").fill("Updated");
    await page.locator("#editor button").click();
    await expect(page.locator("#name")).toHaveText("Updated");
    await page.reload();
    await expect(page.locator("#name")).toHaveText("Updated");
    await page.locator("#detail button").click();
    await page.locator("[value=delete]").click();
    await expect(page.locator("#directory")).toBeVisible();
    await expect(page.locator("#records")).not.toContainText("Updated");
  }
});
test("billing and calendar", async ({ page }) => {
  await go(page, "transactions");
  await expect(page.locator("tbody tr:visible")).toHaveCount(6);
  await page.getByText("INV-1284").click();
  await expect(page.locator("#receipt")).toContainText("Sofia Chen");
  await go(page, "calendar");
  await page.locator("[name=title]").fill("Test event");
  await page.locator("[name=time]").fill("11:30");
  await page.locator("form button").click();
  await page.reload();
  await expect(page.locator("#agenda")).toContainText("Test event");
  await page.locator("#next").click();
  await expect(page.locator("#agenda")).not.toContainText("Test event");
});
test("recovery and preferences", async ({ page }) => {
  await go(page, "login");
  await page.getByText("Forgot password?").click();
  await page.locator("input").fill("demo@example.com");
  await page.locator("form button").click();
  await page.locator("input").fill("123456");
  await page.locator("form button").click();
  await page.locator("input").first().fill("demopass");
  await page.locator("input").last().fill("demopass");
  await page.locator("form button").click();
  await expect(page.locator("h1")).toHaveText("Sign in");
  await go(page, "settings");
  await page.locator("select").selectOption("dark");
  await page.getByRole("button", { name: "Save settings" }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await go(page, "notifications");
  await page.locator("#mark-all").click();
  await expect(page.locator("#unread")).toHaveText("0 unread");
});
