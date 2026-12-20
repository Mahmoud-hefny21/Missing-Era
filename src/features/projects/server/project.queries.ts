import "server-only";
import { db } from "@/lib/server/db/prisma";
import { url } from "@/lib/shared/validation";
import { publicRead } from "@/lib/server/db/public-cache";
async function load(featured: boolean) {
  const rows = await db.project.findMany({
    where: { isPublished: true, isFeatured: featured || undefined },
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    take: featured ? 3 : undefined,
    select: {
      isPublished: true,
      id: true,
      title: true,
      coverImageUrl: true,
      category: true,
      technologies: true,
      shortDescription: true,
      liveUrl: true,
    },
  });
  return rows.filter(
    (p) => p.coverImageUrl && url.safeParse(p.liveUrl).success,
  );
}
const all = publicRead("projects", () => load(false));
const highlights = publicRead("projects", () => load(true), "featured");
export function published(featured = false) {
  return featured ? highlights() : all();
}
