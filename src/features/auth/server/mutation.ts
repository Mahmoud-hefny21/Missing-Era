import "server-only";
import { validForm, type MutationArea } from "./fields";
import { deniedAccess } from "@/lib/server/security/audit";
import { expirePublic } from "@/lib/server/db/public-cache";
import { current } from "./require-user";
import { allows } from "./permissions";
import { boundary, failure, problem } from "@/lib/server/security/boundary";
import { throttle } from "@/lib/server/security/rate-limit";
import { db } from "@/lib/server/db/prisma";
import type { Prisma } from "@prisma/client";
import { z } from "zod";
export type Actor = NonNullable<Awaited<ReturnType<typeof current>>>;
export type Change = {
  actor: Actor;
  form: FormData;
  id?: string;
  area: MutationArea;
  remove: boolean;
};
export function protect(
  area: MutationArea,
  handler: (input: Change) => Promise<Response>,
) {
  return async (req: Request) => {
    try {
      const denied = boundary(
        req,
        ["projects", "founders"].includes(area) ? 4200000 : 50000,
      );
      if (denied) return denied;
      const actor = await current();
      if (!actor) return problem("Sign in required", 401);
      if (!allows(actor.role, area)) {
        await deniedAccess(area, actor.id);
        return problem("Access denied", 403);
      }
      const limits = await Promise.all([
        throttle(req, "admin", 60, 5, actor.id),
        throttle(req, "admin-address", 180, 5),
        ...(area === "users"
          ? [throttle(req, "accounts", 12, 5, actor.id)]
          : []),
      ]);
      if (limits.some((l) => l.blocked))
        return problem("Try again in five minutes.", 429);
      const form = await req.formData().catch(() => null);
      if (!form || !validForm(area, form))
        return problem("Invalid form fields.", 422);
      const id = z
        .string()
        .regex(/^[a-z0-9]{1,40}$/)
        .optional()
        .safeParse(form.get("id") ?? undefined);
      if (!id.success) return problem("Invalid ID.");
      const remove = form.get("operation") === "delete";
      if (remove && (!id.data || form.get("confirmation") !== id.data))
        return problem("Confirm deletion.");
      return await handler({ actor, form, id: id.data, area, remove });
    } catch (e) {
      return failure(e);
    }
  };
}
export async function change<T extends { id: string }>(
  input: Change,
  action: string,
  write: (tx: Prisma.TransactionClient) => Promise<T>,
) {
  const result = await db.$transaction(
    async (tx) => {
      const actor = await tx.user.findFirstOrThrow({
        select: { role: true, id: true },
        where: {
          id: input.actor.id,
          version: input.actor.version,
          isActive: true,
          deletedAt: null,
          factor: { not: null },
        },
      });
      if (!allows(actor.role, input.area)) throw Error("Permission changed");
      const row = await write(tx);
      await tx.activityLog.create({
        data: {
          entityType: input.area,
          entityId: row.id,
          action,
          userId: actor.id,
          metadata: { outcome: "success" },
        },
      });
      return row;
    },
    { isolationLevel: "Serializable", timeout: 12000 },
  );
  expirePublic(input.area);
  return result;
}
export const saved = (message = "Saved") => Response.json({ message });
