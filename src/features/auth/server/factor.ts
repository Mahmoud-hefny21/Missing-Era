import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { TOTP, Secret } from "otpauth";

export function authenticator(seed: string) {
  if (!/^[A-Z2-7]{32}$/.test(seed)) throw Error("Invalid enrollment key");
  return new TOTP({ secret: Secret.fromBase32(seed), digits: 6, period: 30 });
}

export function seal(seed: string, id: string, key: string) {
  authenticator(seed);
  const nonce = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", Buffer.from(key, "hex"), nonce);
  cipher.setAAD(Buffer.from(id));
  const data = Buffer.concat([cipher.update(seed), cipher.final()]);
  return Buffer.concat([nonce, cipher.getAuthTag(), data]).toString("base64");
}

export function proof(
  factor: string,
  id: string,
  key: string,
  code: string,
  now = Date.now(),
) {
  if (!/^\d{6}$/.test(code)) return null;
  try {
    const bytes = Buffer.from(factor, "base64");
    const dec = createDecipheriv(
      "aes-256-gcm",
      Buffer.from(key, "hex"),
      bytes.subarray(0, 12),
    );
    dec.setAAD(Buffer.from(id));
    dec.setAuthTag(bytes.subarray(12, 28));
    const seed = Buffer.concat([
      dec.update(bytes.subarray(28)),
      dec.final(),
    ]).toString();
    const offset = authenticator(seed).validate({
      token: code,
      window: 1,
      timestamp: now,
    });
    return offset === null ? null : Math.floor(now / 30000) + offset;
  } catch {
    return null;
  }
}
export const lifetime = 30 * 24 * 3600;
