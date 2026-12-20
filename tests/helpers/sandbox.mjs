import "dotenv/config";
import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { spawnSync } from "node:child_process";
import { PrismaClient } from "@prisma/client";
const file = ".local/qa.json";
const mode = process.argv[2];
if (mode === "init" && !existsSync(file)) {
  mkdirSync(".local", { recursive: true });
  writeFileSync(
    file,
    JSON.stringify({
      schema: "qa_" + randomBytes(10).toString("hex"),
      password: randomBytes(28).toString("hex"),
      secret: randomBytes(48).toString("hex"),
    }),
    { mode: 0o600 },
  );
}
const { schema, password, secret } = JSON.parse(readFileSync(file));
if (!/^qa_[0-9a-f]{20}$/.test(schema)) throw Error("Invalid schema");
for (const key of ["DATABASE_URL", "DIRECT_URL"]) {
  const url = new URL(process.env[key]);
  url.searchParams.set("schema", schema);
  process.env[key] = url.href;
}
process.env.DATABASE_URL = process.env.DIRECT_URL;
Object.assign(process.env, {
  ADMIN_BOOTSTRAP_USERNAME: "qa@example.invalid",
  ADMIN_BOOTSTRAP_PASSWORD: password,
  AUTH_SECRET: secret,
  MFA_KEY: secret.slice(0, 64),
  RESEND_API_KEY: "",
  EMAIL_FROM: "",
  CONTACT_NOTIFICATION_EMAIL: "",
  QA_SCHEMA: schema,
});
function run(script, ...args) {
  const r = spawnSync(
    process.platform === "win32" ? process.execPath : "npm",
    [
      ...(process.platform === "win32"
        ? [
            join(
              dirname(process.execPath),
              "node_modules",
              "npm",
              "bin",
              "npm-cli.js",
            ),
          ]
        : []),
      "run",
      script,
      ...args,
    ],
    { stdio: "inherit" },
  );
  if (r.status !== 0) process.exit(r.status ?? 1);
}
if (mode === "init" || mode === "verify") {
  if (mode === "init") run("db:migrate");
  const db = new PrismaClient({ log: [{ emit: "event", level: "query" }] });
  let check;
  db.$on("query", (event) => {
    check = event.query;
  });
  await db.service.count();
  if (!check?.includes('"' + schema + '"."Service"'))
    throw Error("Unexpected schema");
  if (mode === "init") {
    run("db:seed");
    if (!(await db.user.count())) run("db:bootstrap");
  } else {
    await db.bucket.deleteMany();
  }
  await db.$disconnect();
}
if (mode === "security") run("test");
if (mode === "browser")
  run(
    "test:e2e",
    "--",
    "persistence.spec.ts",
    "--output=.local/accounts/browser-results",
  );
if (mode === "serve") run("start");
if (mode === "verify") {
  run("test");
  run("test:e2e");
}
