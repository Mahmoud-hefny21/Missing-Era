import { chromium } from "playwright";
import { AxeBuilder } from "@axe-core/playwright";
const browser = await chromium.launch();
try {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  for (const path of [
    "/",
    "/about",
    "/services",
    "/projects",
    "/contact",
    "/privacy",
    "/terms",
    "/admin/login",
  ]) {
    await page.goto("http://localhost:1515" + path);
    await page.waitForSelector("h1");
    for (const colorScheme of ["dark", "light"]) {
      await page.emulateMedia({ colorScheme });
      await page.waitForSelector("html." + colorScheme);
      const { violations } = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze();
      console.log(
        path,
        colorScheme,
        violations.map((v) => v.id),
      );
      if (violations.length) process.exitCode = 1;
    }
  }
} finally {
  await browser.close();
}
