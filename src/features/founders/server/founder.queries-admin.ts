import "server-only";
import { db } from "@/lib/server/db/prisma";
import { requireUser } from "@/features/auth/server/require-user";
import { paging } from "@/lib/server/db/page";
import type { Filters } from "@/lib/shared/page";
export async function list(input: Filters) {
  await requireUser("founders");
  const { status, match, term, limit, direction } = paging(input, false);

  return db.founder.findMany({
    ...limit,
    where: {
      isVisible: status ? status === "Visible" : undefined,
      OR: term ? [{ name: match }, { title: match }] : undefined,
    },
    orderBy: [{ sortOrder: direction }, { id: direction }],
    omit: { createdAt: true, updatedAt: true, cloudinaryPublicId: true },
  });
}
