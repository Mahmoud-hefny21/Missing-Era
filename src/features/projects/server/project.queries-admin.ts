import "server-only";
import { db } from "@/lib/server/db/prisma";
import { requireUser } from "@/features/auth/server/require-user";
import { paging } from "@/lib/server/db/page";
import type { Filters } from "@/lib/shared/page";
export async function list(input: Filters) {
  await requireUser("projects");
  const { status, match, term, limit, direction } = paging(input, false);

  return db.project.findMany({
    ...limit,
    where: {
      isPublished: status ? status === "Published" : undefined,
      OR: term ? [{ title: match }, { category: match }] : undefined,
    },
    orderBy: [{ sortOrder: direction }, { id: direction }],
    omit: { createdAt: true, updatedAt: true, cloudinaryPublicId: true },
  });
}
