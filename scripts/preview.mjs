import { chromium } from "@playwright/test";
import { pathToFileURL } from "node:url";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 960 },
  });
  await page.goto(pathToFileURL("dist/index.html").href);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: "docs/dashboard.png" });
  await page.locator("header .open-theme").click();
  for (const name of ["Dark", "Blue", "Compact"])
    await page
      .locator("#customizer")
      .getByRole("button", { name, exact: true })
      .click();
  await page.screenshot({ path: "docs/theme.png", animations: "disabled" });
  await page.setViewportSize({ width: 1280, height: 640 });
  await page.goto(pathToFileURL("brand/cover.html").href);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: "brand/social.png" });
} finally {
  await browser.close();
}
