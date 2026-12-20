import "server-only";
import { createHmac } from "node:crypto";
import { db } from "../db/prisma";
import { env } from "@/lib/env/server-env";
export async function throttle(
  req: Request,
  scope: string,
  max: number,
  minutes = 15,
  identifier?: string,
) {
  const address =
    process.env.VERCEL === "1"
      ? req.headers.get("x-vercel-forwarded-for") || "unattributed"
      : "local";
  const interval = minutes * 60000,
    slot = Math.floor(Date.now() / interval);
  const key = createHmac("sha256", env.AUTH_SECRET)
    .update([scope, identifier || address, slot].join(":"))
    .digest("hex");
  const { hits } = await db.bucket.upsert({
    where: { key },
    create: { key, hits: 1, expires: new Date((slot + 1) * interval) },
    update: { hits: { increment: 1 } },
  });
  if (Math.random() < 0.03)
    await db.bucket.deleteMany({ where: { expires: { lt: new Date() } } });
  if (hits > max)
    console.warn(
      JSON.stringify({ event: "rate limit", scope, time: Date.now() }),
    );
  return { hits, blocked: hits > max };
}
