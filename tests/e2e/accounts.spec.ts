import { chromium } from "@playwright/test";
import {
  test,
  expect,
  type APIRequestContext,
  type Page,
} from "@playwright/test";
import { PrismaClient } from "@prisma/client";
import { Secret } from "otpauth";
import {
  authenticator,
  seal,
  lifetime,
} from "../../src/features/auth/server/factor";
import { founders } from "../../src/features/users/founders";
import { modules } from "../../src/features/auth/server/permissions";
import sharp from "sharp";
import jsQR from "jsqr";
const origin = "http://localhost:1515";
const headers = { origin };
const db = new PrismaClient();
async function signIn(
  req: APIRequestContext,
  username: string,
  password: string,
  code: string,
) {
  const { csrfToken } = await (await req.get("/api/auth/csrf")).json();
  const res = await req.post("/api/auth/callback/credentials", {
    headers: { origin, "X-Auth-Return-Redirect": "1" },
    form: {
      csrfToken,
      username,
      password,
      code,
      callbackUrl: origin + "/admin",
    },
  });
  return (
    res.ok() && !!(await (await req.get("/api/auth/session")).json())?.user
  );
}
async function enroll(page: Page, username: string, password: string) {
  const req = page.request;
  const res = await req.post("/api/enrollment", {
    headers,
    form: { username, password },
  });
  expect(res.status()).toBe(200);
  expect(res.headers()["cache-control"]).toContain("no-store");
  const { qr } = await res.json();
  const { data, info } = await sharp(Buffer.from(qr.split(",")[1], "base64"))
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const uri = new URL(
    jsQR(new Uint8ClampedArray(data), info.width, info.height)!.data,
  );
  expect(uri.protocol).toBe("otpauth:");
  const otp = authenticator(uri.searchParams.get("secret")!);
  const code = otp.generate();
  const reply = await req.post("/api/enrollment", { headers, form: { code } });
  expect(reply.status()).toBe(200);
  const codes = (await reply.text()).split("\n");
  expect(new Set(codes).size).toBe(10);
  expect(await signIn(req, username, password, code)).toBe(false);
  const fresh = otp.generate({ timestamp: Date.now() + 30000 });
  expect(await signIn(req, username, password, fresh)).toBe(true);
  return codes;
}
test("isolated founders, enrollment, recovery, permissions and session lifecycle", async ({
  page,
  browser,
  request,
}) => {
  test.setTimeout(360000);
  const schema = process.env.QA_SCHEMA!;
  if (
    !/^qa_[0-9a-f]{20}$/.test(schema) ||
    new URL(process.env.DATABASE_URL!).searchParams.get("schema") !== schema ||
    (await request.get("/admin/login")).headers()["x-qa-run"] !== schema
  )
    throw Error("QA only");
  const owner = process.env.ADMIN_BOOTSTRAP_USERNAME!,
    verify = process.env.ADMIN_BOOTSTRAP_PASSWORD!;
  const seed = new Secret({ size: 20 }).base32;
  const admin = await db.user.findUniqueOrThrow({ where: { username: owner } });
  await db.user.update({
    where: { id: admin.id },
    data: {
      factor: seal(seed, admin.id, process.env.MFA_KEY!),
      lastStep: -1,
      version: { increment: 1 },
    },
  });
  expect(
    await signIn(page.request, owner, verify, authenticator(seed).generate()),
  ).toBe(true);
  const change = async (
    req: APIRequestContext,
    form: Record<string, string>,
    pass = verify,
  ) =>
    (
      await req.post("/api/admin/users", {
        headers,
        form: { verify: pass, confirmation: form.id ?? "create", ...form },
      })
    ).status();
  expect(
    await change(request, { id: admin.id, password: crypto.randomUUID() }),
  ).toBe(401);
  expect(await change(request, { username: "unregistered" })).toBe(401);
  expect(
    await change(page.request, { id: admin.id, operation: "delete" }),
  ).toBe(400);
  const accounts = [];
  for (const f of founders) {
    const previous = await db.user.findUnique({
      where: { username: f.username },
    });
    if (previous)
      await db.user.update({
        where: { id: previous.id },
        data: {
          username: "previous." + previous.id,
          isActive: false,
          deletedAt: new Date(),
          version: { increment: 1 },
        },
      });
    const profile = {
      ...f,
      password: crypto.randomUUID(),
      role: "SUPER_ADMIN",
      isActive: "on",
    };
    expect(await change(page.request, profile)).toBe(200);
    const row = await db.user.findUniqueOrThrow({
      where: { username: f.username },
    });
    expect(row.role).toBe("SUPER_ADMIN");
    expect(row.passwordHash.startsWith("$argon2id$")).toBe(true);
    const client = await browser.newPage({ baseURL: origin });
    const codes = await enroll(client, f.username, profile.password);
    for (const area of Object.keys(modules))
      expect(
        (
          await client.request.get(
            area === "overview" ? "/admin" : "/admin/" + area,
          )
        ).status(),
        area,
      ).toBe(200);
    accounts.push({ client, profile, codes, id: row.id });
  }
  const [a, b, c] = accounts;
  expect(
    await change(page.request, {
      ...a.profile,
      username: " " + a.profile.username.toUpperCase() + " ",
    }),
  ).toBe(409);
  expect(
    await change(page.request, {
      ...a.profile,
      id: a.id,
      role: "CONTENT_MANAGER",
    }),
  ).toBe(400);
  expect(
    await change(
      b.client.request,
      { ...a.profile, id: a.id },
      crypto.randomUUID(),
    ),
  ).toBe(403);
  await a.client.goto("/admin/users");
  await a.client.setViewportSize({ width: 360, height: 800 });
  expect(
    await a.client.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(360);
  await a.client.reload();
  await expect(
    a.client.getByText(/SUPER_ADMIN .* FULL ACCESS/).first(),
  ).toBeVisible();
  const state = await a.client.context().storageState();
  const cookie = state.cookies.find((c) => c.name.endsWith("session-token"))!;
  expect(
    cookie.httpOnly && cookie.expires > Date.now() / 1000 + lifetime - 300,
  ).toBe(true);
  const restarted = await chromium.launch();
  const restored = await restarted.newContext({
    baseURL: origin,
    storageState: state,
  });
  await db.adminSession.updateMany({
    where: { userId: a.id },
    data: {
      createdAt: new Date(Date.now() - 7200000),
      expiresAt: new Date(Date.now() + 120000),
    },
  });
  expect((await restored.request.get("/admin")).status()).toBe(200);
  expect(
    await db.adminSession.count({
      where: {
        userId: a.id,
        expiresAt: { gt: new Date(Date.now() + 29 * 86400000) },
      },
    }),
  ).toBe(1);
  await restored.addCookies([{ ...cookie, value: cookie.value + "x" }]);
  expect((await restored.request.get("/admin")).status()).toBe(401);
  await restored.close();
  await restarted.close();
  await db.adminSession.updateMany({
    where: { userId: a.id },
    data: { expiresAt: new Date(Date.now() - 1000) },
  });
  expect((await a.client.request.get("/admin")).status()).toBe(401);
  expect(
    await signIn(request, a.profile.username, crypto.randomUUID(), a.codes[0]),
  ).toBe(false);
  expect(
    await signIn(request, a.profile.username, a.profile.password, a.codes[0]),
  ).toBe(true);
  expect(
    await change(
      c.client.request,
      { id: a.id, operation: "revoke" },
      c.profile.password,
    ),
  ).toBe(200);
  expect((await request.get("/admin")).status()).toBe(401);
  expect(
    await signIn(request, a.profile.username, a.profile.password, a.codes[0]),
  ).toBe(false);
  expect((await b.client.request.get("/admin")).status()).toBe(200);
  expect(
    await change(
      c.client.request,
      {
        username: b.profile.username,
        name: b.profile.name,
        role: b.profile.role,
        id: b.id,
        password: "",
      },
      c.profile.password,
    ),
  ).toBe(200);
  expect((await b.client.request.get("/admin")).status()).toBe(401);
  expect(
    await signIn(
      b.client.request,
      b.profile.username,
      b.profile.password,
      b.codes[0],
    ),
  ).toBe(false);
  expect(await change(page.request, { id: c.id, operation: "resetMfa" })).toBe(
    200,
  );
  expect((await c.client.request.get("/admin")).status()).toBe(401);
  const reset = await db.user.findUniqueOrThrow({ where: { id: c.id } });
  expect(!reset.factor && !reset.recoveryHashes.length).toBe(true);
  expect(await change(page.request, { id: c.id, operation: "delete" })).toBe(
    200,
  );
  expect(
    await db.user.count({
      where: { id: c.id, deletedAt: { not: null }, isActive: false },
    }),
  ).toBe(1);
  expect(
    await db.activityLog.count({
      where: { entityId: c.id, action: { contains: "MFA reset" } },
    }),
  ).toBe(1);
  for (const { client } of accounts) await client.close();
  await db.$disconnect();
});
