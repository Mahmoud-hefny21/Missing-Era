import "server-only";
import { verify } from "@node-rs/argon2";
import { db } from "@/lib/server/db/prisma";
import { throttle } from "@/lib/server/security/rate-limit";
import { hashPassword } from "./password";
const dummy = hashPassword(crypto.randomUUID());
export async function denied(action: string, userId?: string) {
  await db.activityLog.create({
    data: {
      entityType: "auth",
      userId,
      entityId: userId,
      action,
      metadata: { outcome: "denied" },
    },
  });
  return null;
}
export async function identify(
  req: Request,
  input?: { username: string; password: string },
  action = "Login failed",
) {
  const ip = await throttle(req, "login", 30);
  if (ip.blocked) return ip.hits === 31 ? denied("Login throttled") : null;
  if (!input) return denied(action);
  const account = await throttle(req, "account", 8, 15, input.username);
  if (account.blocked)
    return account.hits === 9 ? denied("Login throttled") : null;
  if (account.hits > 2)
    await new Promise((r) => setTimeout(r, 250 * account.hits));
  const row = await db.user.findUnique({ where: { username: input.username } });
  const ok = await verify(row?.passwordHash ?? (await dummy), input.password);
  if (!ok || !row?.isActive || row.deletedAt) {
    if (account.hits >= 4)
      console.warn("Security alert: repeated login failures");
    return denied(action, row?.id);
  }
  return row;
}
