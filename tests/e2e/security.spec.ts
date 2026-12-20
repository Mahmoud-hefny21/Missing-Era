import { test, expect } from "@playwright/test";
import { modules } from "../../src/features/auth/server/permissions";
test("password visibility is opt-in on login, setup and recovery", async ({
  page,
}) => {
  for (const width of [360, 1280]) {
    await page.setViewportSize({ width, height: 820 });
    for (const action of [
      "",
      "Set up Google Authenticator",
      "Use a recovery code",
    ]) {
      await page.goto("/admin/login");
      if (action) await page.getByRole("button", { name: action }).click();
      const input = page.getByLabel("Password", { exact: true });
      const value = crypto.randomUUID();
      await input.fill(value);
      await expect(input).toHaveAttribute("type", "password");
      const show = page.getByRole("button", { name: "Show password" });
      await expect(show).toBeInViewport();
      await show.click();
      await expect(input).toHaveAttribute("type", "text");
      expect((await input.inputValue()) === value).toBe(true);
      await page.getByRole("button", { name: "Hide password" }).press("Enter");
      await expect(input).toHaveAttribute("type", "password");
      expect((await input.inputValue()) === value).toBe(true);
      await expect(page).toHaveURL(/\/admin\/login$/);
    }
  }
});
test("every private route rejects anonymous reads without caching", async ({
  request,
}) => {
  for (const area of Object.keys(modules)) {
    const path = area === "overview" ? "/admin" : "/admin/" + area;
    const response = await request.get(path);
    expect(response.status(), path).toBe(401);
    expect(response.headers()["cache-control"]).toContain("no-store");
    expect(response.headers()["content-security-policy"]).toContain(
      "frame-ancestors 'none'",
    );
    expect(response.headers()["x-content-type-options"]).toBe("nosniff");
  }
});
test("staff login requires an authenticator", async ({ page }) => {
  await page.goto("/admin/login");
  await expect(page.getByLabel("Authenticator code")).toHaveAttribute(
    "required",
    "",
  );
});
