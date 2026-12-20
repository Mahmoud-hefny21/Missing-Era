import "server-only";
import { db } from "@/lib/server/db/prisma";
import { publicRead } from "@/lib/server/db/public-cache";
export const visibleFounders = publicRead("founders", async () =>
  db.founder.findMany({
    where: { isVisible: true },
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    select: {
      id: true,
      name: true,
      title: true,
      bio: true,
      photoUrl: true,
      focusAreas: true,
      linkedinUrl: true,
      githubUrl: true,
    },
  }),
);
