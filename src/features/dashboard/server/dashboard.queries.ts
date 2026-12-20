import "server-only";
import { db } from "@/lib/server/db/prisma";
import { requireUser } from "@/features/auth/server/require-user";
import { allows } from "@/features/auth/server/permissions";
export async function overview() {
  const { role } = await requireUser("overview");
  const sales = allows(role, "inquiries"),
    catalog = allows(role, "projects");
  const [fresh, waiting, projects, featured, services, inquiries] =
    await Promise.all([
      sales ? db.inquiry.count({ where: { status: "New" } }) : null,
      sales
        ? db.inquiry.count({
            where: {
              status: { in: ["New", "Reviewing", "Meeting Requested"] },
            },
          })
        : null,
      catalog ? db.project.count({ where: { isPublished: true } }) : null,
      catalog
        ? db.project.count({ where: { isPublished: true, isFeatured: true } })
        : null,
      catalog ? db.service.count({ where: { isActive: true } }) : null,
      sales
        ? db.inquiry.findMany({
            where: { status: { not: "Deleted" } },
            orderBy: { createdAt: "desc" },
            take: 5,
            select: { id: true, fullName: true, service: true, status: true },
          })
        : null,
    ]);
  return {
    metrics: {
      "New inquiries": fresh,
      "Awaiting response": waiting,
      "Published projects": projects,
      "Featured projects": featured,
      "Active services": services,
    },
    inquiries,
    log: allows(role, "activity"),
  };
}
export async function activity(take: number, skip = 0, account?: string) {
  await requireUser("activity");
  return db.activityLog.findMany({
    where: account
      ? {
          OR: [{ userId: account }, { entityType: "users", entityId: account }],
        }
      : undefined,
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      entityType: true,
      entityId: true,
      userId: true,
      action: true,
      createdAt: true,
    },
    take,
    skip,
  });
}
