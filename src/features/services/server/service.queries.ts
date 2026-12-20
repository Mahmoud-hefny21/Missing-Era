import "server-only";
import { db } from "@/lib/server/db/prisma";
import { publicRead } from "@/lib/server/db/public-cache";
export const activeServices = publicRead("services", async () =>
  db.service.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    select: {
      id: true,
      slug: true,
      title: true,
      description: true,
      shortDescription: true,
      iconKey: true,
      deliverables: true,
    },
  }),
);
