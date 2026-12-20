import "server-only";
import { deniedAccess } from "@/lib/server/security/audit";
import { cache } from "react";
import { auth } from "@/auth";
import { db } from "@/lib/server/db/prisma";
import { forbidden, unauthorized } from "next/navigation";
import { allows, type Area } from "./permissions";
export const current = cache(async () => {
  const session = await auth();
  if (
    !session?.user?.id ||
    !("version" in session) ||
    typeof session.version !== "number"
  )
    return null;
  return db.user.findFirst({
    where: {
      id: session.user.id,
      isActive: true,
      deletedAt: null,
      factor: { not: null },
      version: session.version,
    },
    select: { id: true, name: true, role: true, version: true },
  });
});
export async function requireUser(area: Area) {
  const actor = await current();
  if (!actor) unauthorized();
  if (!allows(actor.role, area)) {
    await deniedAccess(area, actor.id);
    forbidden();
  }
  return actor;
}
