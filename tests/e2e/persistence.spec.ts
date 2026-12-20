import { chromium, test, expect } from "@playwright/test";
import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../../src/features/auth/server/password";
import { authenticator } from "../../src/features/auth/server/factor";
import { readFile, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, dirname, resolve } from "node:path";
import jsQR from "jsqr";
import sharp from "sharp";

test("private QR setup, browser process restart, voluntary password reset and logout", async ({
  request,
}) => {
  const schema = process.env.QA_SCHEMA!;
  if (
    !/^qa_[0-9a-f]{20}$/.test(schema) ||
    new URL(process.env.DATABASE_URL!).searchParams.get("schema") !== schema ||
    (await request.get("/admin/login")).headers()["x-qa-run"] !== schema
  )
    throw Error("QA only");
  const db = new PrismaClient();
  const username = "qa-" + crypto.randomUUID(),
    password = crypto.randomUUID(),
    next = crypto.randomUUID();
  const row = await db.user.create({
    data: {
      username,
      name: username,
      passwordHash: await hashPassword(password),
      role: "SUPER_ADMIN",
    },
    select: { id: true },
  });
  const root = resolve(tmpdir());
  const dir = await mkdtemp(join(root, "era-qa-"));
  const start = () =>
    chromium.launchPersistentContext(dir, {
      baseURL: "http://localhost:1515",
      acceptDownloads: true,
    });
  let context = await start();
  try {
    const page = await context.newPage();
    await page.goto("/admin/login");
    await page.getByText("Set up Google Authenticator").click();
    await page.getByLabel("Username").fill(username);
    await page.getByLabel("Password", { exact: true }).fill(password);
    await page.getByText("Generate QR code").click();
    const image = page.getByAltText("Google Authenticator setup QR");
    const src = await image.getAttribute("src");
    const { data, info } = await sharp(
      Buffer.from(src!.split(",")[1], "base64"),
    )
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const uri = new URL(
      jsQR(new Uint8ClampedArray(data), info.width, info.height)!.data,
    );
    const otp = authenticator(uri.searchParams.get("secret")!);
    const wrong = ["000000", "111111", "222222", "333333", "444444"].find(
      (token) => otp.validate({ token, window: 2 }) === null,
    )!;
    await page.getByLabel("Authenticator code").fill(wrong);
    await page.getByText("Confirm and download recovery codes").click();
    await expect(page.getByRole("alert")).toBeVisible();
    await page.getByLabel("Authenticator code").fill(otp.generate());
    const download = page.waitForEvent("download");
    await page.getByText("Confirm and download recovery codes").click();
    const file = await download;
    const recovery = (await readFile(await file.path(), "utf8")).split("\n");
    await file.delete();
    expect(recovery.length).toBe(10);
    await expect(image).toHaveCount(0);
    await page.getByLabel("Username").fill(username);
    await page.getByLabel("Password", { exact: true }).fill(password);
    await page
      .getByLabel("Authenticator code")
      .fill(otp.generate({ timestamp: Date.now() + 30000 }));
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();
    await context.close();
    context = await start();
    const restored = await context.newPage();
    expect((await restored.goto("/admin/users"))?.status()).toBe(200);
    const account = restored
      .locator("details")
      .filter({ hasText: username })
      .first();
    await account.locator("summary").click();
    await account
      .getByLabel("Reset password (leave blank to keep)", { exact: true })
      .fill(next);
    await account
      .getByLabel("Your current password", { exact: true })
      .fill(password);
    const reset = account.locator('input[name="password"]');
    const verify = account.locator('input[name="verify"]');
    await account.getByRole("button", { name: "Show reset password" }).click();
    await expect(reset).toHaveAttribute("type", "text");
    await expect(verify).toHaveAttribute("type", "password");
    await account
      .getByRole("button", { name: "Show your current password" })
      .click();
    await expect(verify).toHaveAttribute("type", "text");
    await account.getByRole("button", { name: "Hide reset password" }).click();
    await expect(reset).toHaveAttribute("type", "password");
    restored.once("dialog", (d) => d.accept());
    const response = restored.waitForResponse((r) =>
      r.url().endsWith("/api/admin/users"),
    );
    await account.getByText("Save changes").click();
    expect((await response).status()).toBe(200);
    expect((await context.request.get("/admin")).status()).toBe(401);
    await restored.goto("/admin/login");
    await restored.getByText("Use a recovery code").click();
    await restored.getByLabel("Username").fill(username);
    await restored.getByLabel("Password", { exact: true }).fill(next);
    await restored
      .getByLabel("Recovery code", { exact: true })
      .fill(recovery[0]);
    await restored
      .getByRole("button", { name: "Sign in", exact: true })
      .click();
    await expect(
      restored.getByRole("heading", { name: "Overview" }),
    ).toBeVisible();
    await restored.getByLabel("Sign out").click();
    await expect(restored).toHaveURL(/login/);
    expect(await db.adminSession.count({ where: { userId: row.id } })).toBe(0);
  } finally {
    await context.close();
    await db.user.update({
      where: { id: row.id, username },
      data: { isActive: false, version: { increment: 1 } },
    });
    await db.$disconnect();
    if (dirname(dir) === root && dir.startsWith(join(root, "era-qa-")))
      await rm(dir, { recursive: true, force: true, maxRetries: 4 });
  }
});
