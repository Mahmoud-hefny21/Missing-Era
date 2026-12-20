import "server-only";
import { createHmac, randomBytes } from "node:crypto";
import { env } from "@/lib/env/server-env";
export function recoveryHash(id: string, code: string) {
  return createHmac("sha256", Buffer.from(env.MFA_KEY, "hex"))
    .update("recovery:" + id + ":" + code.toLowerCase())
    .digest("hex");
}
export function recoverySet(id: string) {
  const codes = Array.from({ length: 10 }, () =>
    randomBytes(16).toString("hex"),
  );
  return { codes, hashes: codes.map((c) => recoveryHash(id, c)) };
}
