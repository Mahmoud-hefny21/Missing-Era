import "server-only";
import { db } from "@/lib/server/db/prisma";
import { requireUser } from "@/features/auth/server/require-user";
import { paging } from "@/lib/server/db/page";
import { type Filters, size } from "@/lib/shared/page";
export async function list(input: Filters) {
  await requireUser("inquiries");
  const { term, status, group, direction, match, limit } = paging(input, true);
  const [rows, groups] = await Promise.all([
    db.inquiry.findMany({
      ...limit,
      where: {
        status: { not: "Deleted", equals: status || undefined },
        service: group || undefined,
        OR: term
          ? [
              { fullName: match },
              { email: match },
              { company: match },
              { service: match },
            ]
          : undefined,
      },
      omit: { requestId: true, consentAt: true, updatedAt: true },
      orderBy: [{ createdAt: direction }, { id: direction }],
    }),
    db.inquiry.groupBy({
      where: { status: { not: "Deleted" } },
      by: ["service"],
      orderBy: { service: "asc" },
    }),
  ]);
  const ids = rows.slice(0, size).map((r) => r.id);
  const events = ids.length
    ? await db.activityLog.findMany({
        where: { entityType: "email", entityId: { in: ids } },
        orderBy: { createdAt: "desc" },
        select: { entityId: true, action: true },
      })
    : [];
  const history = new Map<string, string[]>();
  for (const event of events) {
    if (!event.entityId) continue;
    const actions = history.get(event.entityId) ?? [];
    actions.push(event.action);
    history.set(event.entityId, actions);
  }
  return { rows, history, groups: groups.map((r) => r.service) };
}
