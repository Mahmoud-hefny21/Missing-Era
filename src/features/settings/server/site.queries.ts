import "server-only";
import { publicRead } from "@/lib/server/db/public-cache";
import { db } from "@/lib/server/db/prisma";
import { settingsSchema, contentSchema } from "../schemas/settings.schema";
import { settings, content } from "@/config/defaults";
export const site = publicRead("site", async () => {
  const rows = Object.fromEntries(
    (
      await db.siteSetting.findMany({
        select: { key: true, value: true },
        where: { key: { in: ["settings", "content"] } },
      })
    ).map((r) => [r.key, r.value]),
  );
  return {
    settings: settingsSchema.parse(rows.settings ?? settings),
    content: contentSchema.parse(rows.content ?? content),
  };
});
