import "server-only";
import { db } from "../db/prisma";
import type { Area } from "@/features/auth/server/permissions";
export async function deniedAccess(area: Area, userId: string) {
  console.warn(
    JSON.stringify({ event: "authorization denied", area, time: Date.now() }),
  );
  await db.activityLog
    .create({
      data: {
        userId,
        entityType: "auth",
        action: "Access denied",
        metadata: { area, outcome: "denied" },
      },
    })
    .catch(() => console.error("Security audit unavailable"));
}
