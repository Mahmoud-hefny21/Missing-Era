import { it, expect, vi } from "vitest";
import { randomBytes } from "node:crypto";
import { Secret } from "otpauth";
import {
  authenticator,
  proof,
  seal,
  lifetime,
} from "@/features/auth/server/factor";
import { validForm } from "@/features/auth/server/fields";
import { loginSchema } from "@/features/auth/schemas/login.schema";
import { boundary } from "@/lib/server/security/boundary";
import { normalize } from "@/lib/server/cloudinary/upload";
import sharp from "sharp";
vi.mock("@/lib/env/server-env", () => ({
  env: { NEXT_PUBLIC_SITE_URL: "http://localhost:1515" },
}));
it("requires MFA and binds enrollment to one staff identity", () => {
  const key = randomBytes(32).toString("hex"),
    seed = new Secret({ size: 20 }).base32;
  const factor = seal(seed, "one", key),
    now = Date.now(),
    code = authenticator(seed).generate({ timestamp: now });
  expect(proof(factor, "one", key, code, now)).toBe(Math.floor(now / 30000));
  expect(proof(factor, "two", key, code, now)).toBeNull();
  expect(proof(factor, "one", key, "", now)).toBeNull();
  expect(
    loginSchema.safeParse({ username: "a@example.org", password: "example" })
      .success,
  ).toBe(false);
});
it("bounds session inactivity to 30 days", () => {
  expect(lifetime).toBe(2592000);
});
it("rejects unexpected and repeated form keys", () => {
  const data = new FormData();
  data.append("title", "Text");
  expect(validForm("projects", data)).toBe(true);
  data.append("role", "unknown");
  expect(validForm("projects", data)).toBe(false);
  data.delete("role");
  data.append("title", "Again");
  expect(validForm("projects", data)).toBe(false);
});
it("requires the configured origin, bounded length and expected media", () => {
  const base = "http://localhost:1515";
  const request = (origin = base, length = "10", type = "application/json") =>
    boundary(
      new Request(base + "/api/contact", {
        headers: { origin, "content-length": length, "content-type": type },
      }),
    )?.status;
  expect(request()).toBeUndefined();
  expect(request("https://example.org")).toBe(403);
  expect(request(base, "50000")).toBe(413);
  expect(request(base, "invalid")).toBe(413);
  expect(request(base, "10", "text/plain")).toBe(415);
});
it("accepts decoded images only and enforces upload limits", async () => {
  const bytes = await sharp({
    create: { width: 70, height: 70, channels: 3, background: "blue" },
  })
    .png()
    .toBuffer();
  const file = (input: Uint8Array, type: string) =>
    new File([new Uint8Array(input)], "test", { type });
  expect(
    (await sharp(await normalize(file(bytes, "image/png"))).metadata()).format,
  ).toBe("webp");
  for (const value of [
    file(bytes, "image/jpeg"),
    file(bytes, "application/octet-stream"),
    file(new Uint8Array(16), "image/png"),
    file(new Uint8Array(4000001), "image/png"),
  ])
    await expect(normalize(value)).rejects.toThrow();
});
