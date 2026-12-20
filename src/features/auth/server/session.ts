import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { db } from "@/lib/server/db/prisma";
import { env } from "@/lib/env/server-env";
import { loginSchema } from "../schemas/login.schema";
import { proof, lifetime } from "./factor";
import { identify, denied } from "./credentials";
import { recoveryHash } from "./recovery";
const digest = (key: string) => createHash("sha256").update(key).digest("hex");
const expiry = () => new Date(Date.now() + lifetime * 1000);
export async function authorize(input: unknown, req: Request) {
  const parsed = loginSchema.safeParse(input);
  const row = await identify(req, parsed.data);
  if (!row || !parsed.success) return null;
  const { id, version, factor, recoveryHashes } = row;
  const { code } = parsed.data;
  const step = factor ? proof(factor, id, env.MFA_KEY, code) : null;
  const hash = recoveryHash(id, code);
  if (!factor || (step === null && !recoveryHashes.includes(hash)))
    return denied("Login failed", id);
  const sid = randomBytes(32).toString("base64url");
  const ok = await db.$transaction(
    async (tx) => {
      const result = await tx.user.updateMany({
        where: {
          id,
          version,
          isActive: true,
          deletedAt: null,
          ...(step === null
            ? { recoveryHashes: { equals: recoveryHashes } }
            : { lastStep: { lt: step } }),
        },
        data: {
          lastLoginAt: new Date(),
          ...(step === null
            ? { recoveryHashes: recoveryHashes.filter((x) => x !== hash) }
            : { lastStep: step }),
        },
      });
      if (!result.count) return false;
      await tx.adminSession.deleteMany({
        where: { expiresAt: { lte: new Date() } },
      });
      await tx.adminSession.create({
        data: { digest: digest(sid), version, userId: id, expiresAt: expiry() },
      });
      await tx.activityLog.create({
        data: {
          userId: id,
          entityId: id,
          entityType: "auth",
          action: step === null ? "Signed in with recovery code" : "Signed in",
          metadata: { outcome: "success" },
        },
      });
      return true;
    },
    { timeout: 12000 },
  );
  return ok ? { id, sid, version } : denied("Login failed", id);
}
export async function refresh(sid: string, userId: string, version: number) {
  const result = await db.adminSession.updateMany({
    where: {
      digest: digest(sid),
      userId,
      version,
      expiresAt: { gt: new Date() },
      user: { version, isActive: true, deletedAt: null, factor: { not: null } },
    },
    data: { expiresAt: expiry() },
  });
  return result.count === 1;
}
export async function logout(sid: string, userId: string, version: number) {
  await db.$transaction(async (tx) => {
    const valid = await tx.user.updateMany({
      where: {
        id: userId,
        version,
        sessions: {
          some: { digest: digest(sid), expiresAt: { gt: new Date() } },
        },
      },
      data: { version: { increment: 1 } },
    });
    if (!valid.count) return;
    await tx.adminSession.deleteMany({ where: { userId, version } });
    await tx.activityLog.create({
      data: {
        userId,
        entityId: userId,
        action: "Signed out and revoked sessions",
        entityType: "auth",
        metadata: { outcome: "success" },
      },
    });
  });
}
