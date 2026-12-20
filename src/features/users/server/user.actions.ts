import { storeFactor } from "@/features/auth/server/store-factor";
import "server-only";
import { change, saved, type Change } from "@/features/auth/server/mutation";
import { userSchema } from "../schemas/user.schema";
import { founderFor } from "../founders";
import { invalid, problem } from "@/lib/server/security/boundary";
import { hashPassword } from "@/features/auth/server/password";
import { verify } from "@node-rs/argon2";
import { db } from "@/lib/server/db/prisma";

export async function mutate(input: Change) {
  const { id, actor, form } = input;
  const op = String(form.get("operation") ?? "save");
  if (form.get("confirmation") !== (id ?? "create") || (!id && op !== "save"))
    return problem("Confirm the account operation.");
  const user = await db.user.findUniqueOrThrow({
    where: { id: actor.id },
    select: { passwordHash: true },
  });
  if (
    !form.get("verify") ||
    !(await verify(user.passwordHash, String(form.get("verify"))))
  ) {
    await db.activityLog.create({
      data: {
        userId: actor.id,
        entityType: "users",
        entityId: id,
        action: "Account change denied",
        metadata: { outcome: "denied" },
      },
    });
    return problem("Verify your current password.", 403);
  }
  const parsed = userSchema.safeParse(Object.fromEntries(form));
  if (op === "save" && !parsed.success) return invalid(parsed.error);
  const data = op === "save" ? parsed.data : undefined;
  const existing = id
    ? await db.user.findFirst({
        where: { id, deletedAt: null },
        select: { username: true, version: true, role: true, isActive: true },
      })
    : null;
  if (id && !existing) return problem("Account unavailable.", 404);
  if (!id && !data?.password) return problem("Set a password.");
  // An enrolled administrator must remain able to recover other accounts.
  if (
    id === actor.id &&
    (input.remove ||
      op === "resetMfa" ||
      (data && (!data.isActive || data.role !== actor.role)))
  )
    return problem("Another enrolled administrator must perform this change.");
  if (data) {
    const founder = founderFor(data.username);
    if (
      (founder &&
        (data.role !== "SUPER_ADMIN" || data.name !== founder.name)) ||
      (existing &&
        existing.username !== data.username &&
        (founder || founderFor(existing.username)))
    )
      return problem("Use the official founder identity and full access role.");
  }
  const passwordHash = input.remove
    ? await hashPassword(crypto.randomUUID())
    : data?.password
      ? await hashPassword(data.password)
      : undefined;
  const changes =
    op === "resetMfa"
      ? ["MFA reset"]
      : input.remove
        ? ["Account deleted"]
        : !existing
          ? ["Account created"]
          : !data
            ? []
            : [
                ...(passwordHash ? ["Password reset"] : []),
                ...(existing.role !== data.role
                  ? ["Role changed to " + data.role]
                  : []),
                ...(existing.isActive !== data.isActive
                  ? [
                      data.isActive
                        ? "Account activated"
                        : "Account deactivated",
                    ]
                  : []),
                "Account updated",
              ];
  if (id) changes.push("Sessions revoked");
  await change(input, changes.join(" / "), async (tx) => {
    const profile = data
      ? {
          username: data.username,
          name: data.name,
          role: data.role,
          isActive: data.isActive,
        }
      : undefined;
    if (!id || !existing) {
      if (!profile || !passwordHash) throw Error();
      return tx.user.create({
        data: { ...profile, passwordHash },
        select: { id: true },
      });
    }
    if (input.remove || op === "resetMfa") {
      if (!(await storeFactor(tx, id, existing.version, null, actor)))
        throw Error("Account changed");
    }
    const updated = await tx.user.update({
      where: { id, version: existing.version, deletedAt: null },
      select: { id: true },
      data: {
        ...profile,
        passwordHash,
        version: { increment: 1 },
        ...(input.remove || op === "resetMfa"
          ? { lastStep: -1, recoveryHashes: [] }
          : {}),
        ...(input.remove
          ? {
              deletedAt: new Date(),
              username: "deleted." + id,
              name: "Deleted account",
              isActive: false,
            }
          : {}),
      },
    });
    await tx.adminSession.deleteMany({ where: { userId: id } });
    return updated;
  });
  return saved(
    !id
      ? "Account created. Set up Google Authenticator before signing in."
      : id === actor.id
        ? "Saved. Sign in again."
        : "Saved. Sessions revoked.",
  );
}
