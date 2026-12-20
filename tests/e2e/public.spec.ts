import { test, expect } from "@playwright/test";
test("public layout, navigation, accessibility and themes", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(0, 150));
  });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Build.");
  await page.getByRole("button", { name: "Switch to light mode" }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveClass(/light/);
  await page.setViewportSize({ width: 360, height: 820 });
  await page.getByLabel("Open navigation").click();
  await page.getByRole("dialog").getByText("About", { exact: true }).click();
  await expect(page.getByText("Ismail Sayed")).toBeVisible();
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
    await page.goto(path);
    await expect(page.locator("h1")).toBeVisible();
    for (const mode of ["light", "dark"]) {
      if (
        !(await page
          .locator("html")
          .evaluate((el, m) => el.classList.contains(m), mode))
      )
        await page
          .getByRole("button", { name: "Switch to " + mode + " mode" })
          .click();
      await expect(page.locator("html")).toHaveClass(new RegExp(mode));
      for (const width of [360, 390, 768, 1024, 1440]) {
        await page.setViewportSize({ width, height: 950 });
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
          path + " " + width,
        ).toBeLessThanOrEqual(width);
        if ([390, 1440].includes(width)) {
          await page.evaluate(() => document.fonts.ready);
          await page.screenshot({
            path:
              ".local/" +
              (path.slice(1).replace("/", "-") || "home") +
              mode +
              width +
              ".png",
          });
        }
      }
    }
  }
  expect(errors).toEqual([]);
});

test("homepage keeps a single cached Cloudinary hero and avoids unused route fetches", async ({
  page,
}) => {
  const requests: string[] = [];
  page.on("request", (r) => requests.push(r.url()));
  await page.setViewportSize({ width: 390, height: 880 });
  const response = await page.goto("/");
  expect(response?.headers()["cache-control"]).toContain("no-store");
  await page.waitForLoadState("networkidle");
  const hero = page.locator('img[src*="earth-ai"]');
  await expect(hero).toHaveCount(1);
  expect(await hero.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(
    710,
  );
  expect(requests.filter((url) => url.includes("earth-ai"))).toHaveLength(1);
  expect(requests.filter((url) => url.includes("?_rsc="))).toEqual([]);
  const assets = await page.evaluate(() =>
    performance.getEntriesByType("resource").map((e) => ({
      name: e.name,
      bytes: (e as PerformanceResourceTiming).encodedBodySize,
    })),
  );
  const js = assets
    .filter((e) => e.name.endsWith(".js"))
    .reduce((n, e) => n + e.bytes, 0);
  expect(js).toBeGreaterThan(0);
  expect(js).toBeLessThan(200 * 1024);
  const res = await page.request.get(
    requests.find((url) => url.includes("earth-ai"))!,
  );
  expect(res.url()).toContain("res.cloudinary.com/");
  expect(res.headers()["cache-control"]).toContain("max-age=");
  expect(res.headers()["content-type"]).toContain("image/webp");
});
