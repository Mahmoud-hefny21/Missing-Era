import { test, expect, type Page } from "@playwright/test";
import { PrismaClient } from "@prisma/client";
import { Secret } from "otpauth";
import { authenticator, seal } from "../../src/features/auth/server/factor";
import { hash } from "@node-rs/argon2";
import sharp from "sharp";
const db = new PrismaClient();
const origin = "http://localhost:1515";
const password = process.env.ADMIN_BOOTSTRAP_PASSWORD!;
const png = async (name: string, width: number, height: number) => ({
  name,
  mimeType: "image/png",
  buffer: await sharp({
    create: { width, height, channels: 3, background: "#1d4ed8" },
  })
    .png()
    .toBuffer(),
});
test.beforeEach(async ({ request }) => {
  if (!/^qa_[a-f0-9]{20}$/.test(process.env.QA_SCHEMA || ""))
    throw Error("Use sandbox.mjs verify");
  const row = {
    name: new URL(process.env.DATABASE_URL!).searchParams.get("schema"),
  };
  expect(row.name).toBe(process.env.QA_SCHEMA);
  expect((await request.get("/admin/login")).headers()["x-qa-run"]).toBe(
    row.name,
  );
});
async function login(
  page: Page,
  username = process.env.ADMIN_BOOTSTRAP_USERNAME!,
) {
  const seed = new Secret({ size: 20 }).base32;
  const user = await db.user.findUniqueOrThrow({
    where: { username },
    select: { id: true },
  });
  await db.user.update({
    where: { id: user.id },
    data: {
      factor: seal(seed, user.id, process.env.MFA_KEY!),
      lastStep: -1,
      version: { increment: 1 },
    },
  });
  await page.goto("/admin/login");
  await page
    .getByLabel("Authenticator code")
    .fill(authenticator(seed).generate());
  await page.getByLabel("Username").fill(username);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();
}
test("contact, privacy, administrator, inquiries and founder changes", async ({
  page,
}) => {
  const r = await page.goto("/admin");
  expect(r?.status()).toBe(401);
  expect(r?.headers()["cache-control"]).toContain("no-store");
  await expect(page.getByText("Please sign in to continue.")).toBeVisible();
  expect(r?.headers()["content-security-policy"]).toContain(
    "frame-ancestors 'none'",
  );
  expect(
    (
      await page.request.post("/api/admin/projects", {
        headers: { origin },
        form: { title: "x" },
      })
    ).status(),
  ).toBe(401);
  await page.goto("/services");
  await page.getByText("Discuss This Service").first().click();
  await expect(page.locator("[name=service]")).toHaveValue(
    "full-stack-development",
  );
  const name = "QA " + Date.now();
  await page.getByLabel("Full name").fill(name);
  await page.getByLabel("Email", { exact: true }).fill("visitor@example.com");
  await page.getByLabel("Project description").fill("Short");
  await page.getByLabel("Preferred contact method").selectOption("Phone");
  await page.locator("[name=phone]").fill("-------");
  await page.getByRole("checkbox").check();
  await page.getByText("Send Project Inquiry").click();
  await expect(
    page.getByText("Please check the highlighted fields."),
  ).toBeVisible();
  await expect(page.locator("[name=phone]")).toBeFocused();
  await page.getByLabel("Preferred contact method").selectOption("Email");
  await page.locator("[name=phone]").fill("");
  await page
    .getByLabel("Project description")
    .fill("Isolated inquiry workflow");
  let release!: () => void;
  const waitForCheck = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(
    "**/api/contact",
    async (route) => {
      await waitForCheck;
      await route.continue();
    },
    { times: 1 },
  );
  await page.getByText("Send Project Inquiry").click();
  try {
    await expect(page.getByRole("button", { name: /Sending/ })).toBeDisabled();
  } finally {
    release();
  }
  await expect(page.getByText("Thank you!")).toBeVisible();
  await page.getByText("Send Another Inquiry").click();
  await expect(page.getByLabel("Full name")).toHaveValue("");
  const inquiry = await db.inquiry.findFirstOrThrow({
    where: { fullName: name },
  });
  expect(
    await db.activityLog.count({
      where: { entityId: inquiry.id, action: { contains: "failed" } },
    }),
  ).toBe(2);
  await login(page);
  await page.goto("/admin/inquiries");
  await page.getByText(name, { exact: true }).click();
  await page.locator("select[name=status]:visible").selectOption("Reviewing");
  await page.locator("[name=adminNotes]:visible").fill("Private entry");
  await page
    .locator("button:visible")
    .filter({ hasText: "Save changes" })
    .click();
  await expect(page.getByText("Saved", { exact: true })).toBeVisible();
  expect(
    (await db.inquiry.findUniqueOrThrow({ where: { id: inquiry.id } })).status,
  ).toBe("Reviewing");
  const confirm = await page.request.post("/api/admin/inquiries", {
    headers: { origin },
    form: {
      id: inquiry.id,
      status: "Meeting Confirmed",
      adminNotes: "Internal",
      operation: "meeting",
      confirmedMeetingAt: "2035-01-20T10:00",
    },
  });
  expect((await confirm.json()).message).toContain("Email failed");
  expect(
    (
      await db.inquiry.findUniqueOrThrow({ where: { id: inquiry.id } })
    ).confirmedMeetingAt?.toISOString(),
  ).toBe("2035-01-20T08:00:00.000Z");
  await page.goto("/admin/founders");
  await page.getByText("Rozan Tarek", { exact: true }).click();
  await page.locator("[name=bio]:visible").fill(name);
  await page
    .locator("button:visible")
    .filter({ hasText: "Save changes" })
    .click();
  await expect(page.getByText("Saved", { exact: true })).toBeVisible();
  await page.goto("/about");
  await expect(page.getByText(name)).toBeVisible();
  const founder = await db.founder.findUniqueOrThrow({
    where: { id: "founder1" },
  });
  const setVisibility = async (visible: boolean) => {
    const { id, name, title, linkedinUrl, githubUrl, sortOrder, focusAreas } =
      founder;
    const response = await page.request.post("/api/admin/founders", {
      headers: { origin },
      form: {
        id,
        name,
        title,
        linkedinUrl,
        githubUrl,
        sortOrder,
        focusAreas: focusAreas.join("\n"),
        bio: "",
        ...(visible ? { isVisible: "on" } : {}),
      },
    });
    expect(response.ok()).toBeTruthy();
  };
  try {
    await setVisibility(false);
    await page.reload();
    await expect(page.getByText("Rozan Tarek")).toHaveCount(0);
  } finally {
    await setVisibility(true);
    await page.reload();
    await expect(page.getByText("Rozan Tarek")).toBeVisible();
  }
  for (const path of [
    "",
    "/projects",
    "/services",
    "/founders",
    "/settings",
    "/content",
    "/users",
    "/inquiries",
    "/activity",
  ]) {
    await page.goto("/admin" + path);
    for (const width of [360, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        path,
      ).toBeLessThanOrEqual(width);
      if (width === 1440)
        await page.screenshot({
          path: ".local/admin" + path.slice(1) + ".png",
        });
    }
  }
  const session = (await page.context().cookies()).find((c) =>
    c.name.endsWith("session-token"),
  );
  expect(session?.httpOnly).toBe(true);
  expect(session?.sameSite).toBe("Lax");
  const previous = await db.user.findUniqueOrThrow({
    where: { username: process.env.ADMIN_BOOTSTRAP_USERNAME! },
    select: { version: true },
  });
  await page.getByLabel("Sign out").click();
  await expect(page).toHaveURL(/login/);
  expect(
    (
      await db.user.findUniqueOrThrow({
        where: { username: process.env.ADMIN_BOOTSTRAP_USERNAME! },
        select: { version: true },
      })
    ).version,
  ).toBeGreaterThan(previous.version);
});
test("content role cannot access sales or manage accounts", async ({
  page,
}) => {
  const username = "content@example.invalid";
  const user = await db.user.upsert({
    where: { username },
    create: {
      name: "Restricted",
      role: "CONTENT_MANAGER",
      username,
      passwordHash: await hash(password),
    },
    update: { isActive: true },
  });
  await login(page, username);
  expect((await page.goto("/admin/inquiries"))?.status()).toBe(403);
  await expect(page.getByText(/don’t have access/)).toBeVisible();
  for (const area of ["users", "settings", "inquiries"])
    expect(
      (
        await page.request.post("/api/admin/" + area, {
          headers: { origin },
          form: { id: "x" },
        })
      ).status(),
    ).toBe(403);
  await db.user.update({ where: { id: user.id }, data: { isActive: false } });
  expect(
    (
      await page.request.post("/api/admin/projects", {
        headers: { origin },
        form: { id: "x" },
      })
    ).status(),
  ).toBe(401);
});
test("project upload validation, publish, edit and delete", async ({
  page,
  context,
}) => {
  await login(page);
  await page.goto("/admin/projects");
  await page.getByText("+ Add project").click();
  const name = "Release " + Date.now();
  const form = page.locator("form:visible");
  for (const [k, v] of Object.entries({
    title: name,
    shortDescription: "Isolated upload",
    category: "Web",
    technologies: "React",
    liveUrl: "https://example.com/",
  }))
    await form.locator("[name=" + k + "]").fill(v);
  await form.locator("[name=isPublished]").check();
  await form.locator("[name=image]").setInputFiles({
    name: "bad.png",
    mimeType: "image/png",
    buffer: Buffer.from("invalid"),
  });
  await form.getByText("Save changes").click();
  await expect(
    page.getByRole("alert").filter({ hasText: "valid JPEG" }),
  ).toBeVisible();
  await form
    .locator("[name=image]")
    .setInputFiles(await png("cover.png", 868, 550));
  await form.getByText("Save changes").click();
  await expect(page.getByText("Saved", { exact: true })).toBeVisible();
  await expect(form.getByAltText("Image preview")).toHaveCount(0);
  await page.goto("/projects");
  const link = page
    .getByRole("article")
    .filter({ hasText: name })
    .getByText("View Project");
  await expect(link).toHaveAttribute("href", "https://example.com/");
  const cover = page
    .getByRole("article")
    .filter({ hasText: name })
    .locator("img");
  await cover.scrollIntoViewIfNeeded();
  await expect(cover).toHaveAttribute("loading", "lazy");
  await expect(cover).toHaveAttribute("srcset", /f_auto,q_auto,c_limit,w_/);
  await expect
    .poll(() => cover.evaluate((node: HTMLImageElement) => node.naturalWidth))
    .toBeGreaterThan(0);
  await context.route("https://example.com/**", (route) =>
    route.fulfill({ body: "Destination" }),
  );
  const [popup] = await Promise.all([page.waitForEvent("popup"), link.click()]);
  expect(popup.url()).toBe("https://example.com/");
  await popup.close();
  await page.goto("/admin/projects");
  await page.getByText(name, { exact: true }).click();
  await form.locator("[name=isPublished]").uncheck();
  await form
    .locator("[name=image]")
    .setInputFiles(await png("replacement.png", 1200, 600));
  await form.getByText("Save changes").click();
  await expect(page.getByText("Saved", { exact: true })).toBeVisible();
  await page.goto("/projects");
  await expect(page.getByText(name)).toHaveCount(0);
  await page.goto("/admin/projects");
  await page.getByText(name, { exact: true }).click();
  page.once("dialog", (d) => d.accept());
  await form.getByText("Delete").click();
  await expect(page.getByText(name)).toHaveCount(0);
});
test("settings, content, service visibility, sales access and CSRF", async ({
  page,
  browser,
}) => {
  await login(page);
  const post = (area: string, form: Record<string, string>) =>
    page.request.post("/api/admin/" + area, {
      headers: { origin },
      form:
        area === "users"
          ? { ...form, confirmation: form.id ?? "create" }
          : form,
    });
  expect(
    (
      await page.request.post("/api/admin/services", {
        headers: { origin: "https://example.org" },
        form: { id: "x" },
      })
    ).status(),
  ).toBe(403);
  const token = Date.now().toString();
  const account = {
    name: "Sales",
    username: "sales" + token + "@example.invalid",
    role: "SALES_MANAGER",
    isActive: "on",
    password,
    verify: password,
  };
  expect((await post("users", account)).ok()).toBeTruthy();
  const sales = await browser.newPage({ baseURL: origin });
  await login(sales, account.username);
  await sales.goto("/admin/inquiries");
  await expect(sales.getByRole("heading", { name: "Inquiries" })).toBeVisible();
  expect(
    (
      await sales.request.post("/api/admin/projects", {
        headers: { origin },
        form: { id: "x" },
      })
    ).status(),
  ).toBe(403);

  const { id } = await db.user.findUniqueOrThrow({
    where: { username: account.username },
  });
  expect(
    (
      await post("users", {
        ...account,
        id,
        password: "",
        isActive: "on",
        role: "CONTENT_MANAGER",
      })
    ).ok(),
  ).toBeTruthy();
  expect((await sales.request.get("/admin/inquiries")).status()).toBe(401);
  await login(sales, account.username);
  expect(
    (
      await post("users", {
        ...account,
        id,
        role: "CONTENT_MANAGER",
        password: crypto.randomUUID(),
      })
    ).ok(),
  ).toBeTruthy();
  expect((await sales.request.get("/admin")).status()).toBe(401);
  await sales.close();
  const serviceOption = await db.service.findFirstOrThrow({
    where: { isActive: true },
  });
  const email = "qa-" + token + "@example.invalid";
  expect(
    (
      await post("inquiries", {
        fullName: "QA Entry",
        email,
        service: serviceOption.slug,
        projectDescription: "Contact permission recorded",
        consent: "on",
      })
    ).status(),
  ).toBe(200);
  const entry = await db.inquiry.findFirstOrThrow({ where: { email } });
  expect(
    (
      await post("inquiries", {
        id: entry.id,
        operation: "delete",
        confirmation: entry.id,
      })
    ).status(),
  ).toBe(200);
  expect(
    (await db.inquiry.findUniqueOrThrow({ where: { id: entry.id } })).status,
  ).toBe("Deleted");
  for (const key of ["settings", "content"]) {
    const row = await db.siteSetting.findUniqueOrThrow({ where: { key } });
    const old = row.value as Record<string, string>;
    if (key === "content")
      expect(
        (
          await post(key, { id: key, operation: "delete", confirmation: key })
        ).status(),
      ).toBe(200);
    const field = key === "settings" ? "seoTitle" : "footer";
    expect((await post(key, { ...old, [field]: token })).ok()).toBeTruthy();
    await page.goto("/");
    if (key === "settings") await expect(page).toHaveTitle(token);
    else await expect(page.locator("footer")).toContainText(token);
    expect((await post(key, old)).ok()).toBeTruthy();
  }
  const service = {
    title: token,
    iconKey: "AI",
    slug: token,
    description: "Isolated",
    shortDescription: "Isolated",
    deliverables: "QA",
    sortOrder: "6",
  };
  expect((await post("services", service)).ok()).toBeTruthy();
  await page.goto("/services");
  await expect(page.getByText(token)).toHaveCount(0);
  const item = await db.service.findUniqueOrThrow({ where: { slug: token } });
  expect(
    (await post("services", { ...service, id: item.id, isActive: "on" })).ok(),
  ).toBeTruthy();
  await page.reload();
  await expect(page.getByRole("heading", { name: token })).toBeVisible();
  expect(
    (
      await post("services", {
        id: item.id,
        operation: "delete",
        confirmation: item.id,
      })
    ).ok(),
  ).toBeTruthy();
});

test("founder creation, empty search, update and public removal", async ({
  page,
}) => {
  await login(page);
  const name = "Isolated founder " + crypto.randomUUID();
  await page.goto("/admin/founders");
  const search = page.getByRole("searchbox");
  await search.fill(name);
  await expect(page.getByText("No records to display.")).toBeVisible();
  await page.getByText("+ Add founder").click();
  const form = page.locator("form:visible");
  await form.getByLabel("Name", { exact: true }).fill(name);
  await form.getByLabel("Title", { exact: true }).fill("QA");
  await form.getByLabel("Focus areas").fill("Verification");
  await form.getByLabel("Is visible").check();
  await form.getByText("Save changes").click();
  await expect(page.getByText(name, { exact: true })).toBeVisible();
  const row = await db.founder.findFirstOrThrow({
    where: { name },
    select: { id: true },
  });
  try {
    await page.goto("/about");
    await expect(page.getByText(name, { exact: true })).toBeVisible();
    await page.goto("/admin/founders");
    await page.getByText(name, { exact: true }).click();
    await form.getByLabel("Title", { exact: true }).fill("Updated QA title");
    await form.getByText("Save changes").click();
    await expect(
      page.getByText("Updated QA title", { exact: true }),
    ).toBeVisible();
    await page.goto("/about");
    await expect(
      page.getByText("Updated QA title", { exact: true }),
    ).toBeVisible();
  } finally {
    const response = await page.request.post("/api/admin/founders", {
      headers: { origin },
      form: { id: row.id, operation: "delete", confirmation: row.id },
    });
    expect(response.ok()).toBe(true);
  }
  await page.goto("/about");
  await expect(page.getByText(name, { exact: true })).toHaveCount(0);
  expect(await db.founder.count({ where: { id: row.id } })).toBe(0);
});
