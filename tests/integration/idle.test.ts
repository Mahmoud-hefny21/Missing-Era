import { test, expect, vi } from "vitest";
import { PrismaClient } from "@prisma/client";
import { createHash, randomBytes } from "node:crypto";
import { Secret } from "otpauth";
import { hashPassword } from "../../src/features/auth/server/password";
import { seal } from "../../src/features/auth/server/factor";
test.runIf(!!process.env.QA_SCHEMA)(
  "database refresh allows activity after an hour and denies exactly 30 idle days",
  async () => {
    const schema = process.env.QA_SCHEMA!;
    if (
      !/^qa_[0-9a-f]{20}$/.test(schema) ||
      new URL(process.env.DATABASE_URL!).searchParams.get("schema") !== schema
    )
      throw Error("QA only");
    const db = new PrismaClient();
    const id = crypto.randomUUID();
    const sid = randomBytes(32).toString("base64url");
    const digest = createHash("sha256").update(sid).digest("hex");
    const start = Date.now(),
      period = 30 * 86400000;
    try {
      vi.doMock("@/lib/server/db/prisma", () => ({ db }));
      const { refresh } = await import("@/features/auth/server/session");
      await db.user.create({
        data: {
          id,
          name: "Idle QA",
          role: "CONTENT_MANAGER",
          username: "idle-" + id,
          passwordHash: await hashPassword(crypto.randomUUID()),
          factor: seal(
            new Secret({ size: 20 }).base32,
            id,
            process.env.MFA_KEY!,
          ),
          sessions: {
            create: { digest, version: 0, expiresAt: new Date(start + period) },
          },
        },
      });
      const last = start + 7200000;
      vi.useFakeTimers({ toFake: ["Date"] });
      vi.setSystemTime(last);
      expect(await refresh(sid, id, 0)).toBe(true);
      const session = await db.adminSession.findUniqueOrThrow({
        where: { digest },
        select: { expiresAt: true },
      });
      expect(session.expiresAt.getTime()).toBe(last + period);
      vi.setSystemTime(last + period);
      expect(await refresh(sid, id, 0)).toBe(false);
    } finally {
      vi.useRealTimers();
      vi.doUnmock("@/lib/server/db/prisma");
      await db.user.updateMany({
        where: { id, username: "idle-" + id },
        data: { isActive: false, version: { increment: 1 } },
      });
      await db.$disconnect();
    }
  },
  30000,
);
