import { staffRoles } from "../roles";
import "server-only";
import { db } from "@/lib/server/db/prisma";
import { requireUser } from "@/features/auth/server/require-user";
import { paging } from "@/lib/server/db/page";
import type { Filters } from "@/lib/shared/page";
export async function list(input: Filters) {
  await requireUser("users");
  const { status, match, term, limit, direction } = paging(input, true);
  const roles = staffRoles.filter((r) =>
    r.toLowerCase().includes(term.toLowerCase()),
  );
  const rows = await db.user.findMany({
    ...limit,
    where: {
      deletedAt: null,
      isActive: status ? status === "Active" : undefined,
      OR: term
        ? [{ name: match }, { username: match }, { role: { in: roles } }]
        : undefined,
    },
    orderBy: [{ createdAt: direction }, { id: direction }],
    select: {
      id: true,
      createdAt: true,
      lastLoginAt: true,
      factor: true,
      name: true,
      username: true,
      role: true,
      isActive: true,
    },
  });
  return rows.map(({ factor, ...row }) => ({ ...row, enrolled: !!factor }));
}
