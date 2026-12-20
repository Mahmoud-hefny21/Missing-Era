import "dotenv/config";
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
const env = process.env;
const sensitive = [
  env.AUTH_SECRET,
  env.MFA_KEY,
  env.ENROLL_SEED,
  env.RECOVERY_PASSWORD,
  new URL(env.DIRECT_URL).password,
  env.CLOUDINARY_API_SECRET,
  env.CLOUDINARY_API_KEY,
  env.RESEND_API_KEY,
  env.ADMIN_BOOTSTRAP_PASSWORD,
  new URL(env.DATABASE_URL).password,
].filter((v) => v?.length >= 8);
const files = execFileSync(
  "git",
  [
    "-c",
    "safe.directory=" + process.cwd().replaceAll("\\", "/"),
    "ls-files",
    "--cached",
    "--others",
    "--exclude-standard",
    "-z",
  ],
  { encoding: "utf8" },
)
  .split("\0")
  .filter(Boolean);
if (
  files.some(
    (file) => /(^|\/)\.env($|\.)/.test(file) && file !== ".env.example",
  )
)
  throw Error("Unprotected environment file");
for (const key of Object.keys(env))
  if (
    key.startsWith("NEXT_PUBLIC_") &&
    /(SECRET|PASSWORD|TOKEN|API_KEY|DATABASE_URL|DIRECT_URL|MFA_KEY|PRIVATE_KEY)/.test(
      key,
    )
  )
    throw Error("Sensitive public variable name");
for (const f of readdirSync(".next/static", {
  recursive: true,
  withFileTypes: true,
})) {
  if (f.isFile()) files.push(f.parentPath + "/" + f.name);
}
for (const file of files) {
  const body = readFileSync(file);
  if (sensitive.some((secret) => body.includes(secret)))
    throw Error("Sensitive value in " + file);
}
console.log("Checked", files.length, "repository and client assets");
