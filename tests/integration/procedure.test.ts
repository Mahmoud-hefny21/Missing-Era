import { test, expect } from "vitest";
import { PrismaClient } from "@prisma/client";
test.runIf(!!process.env.QA_SCHEMA)(
  "QA procedure is schema bound and rejects a missing actor",
  async () => {
    const schema = process.env.QA_SCHEMA!;
    if (
      !/^qa_[0-9a-f]{20}$/.test(schema) ||
      new URL(process.env.DATABASE_URL!).searchParams.get("schema") !== schema
    )
      throw Error();
    const db = new PrismaClient();
    try {
      const { storeFactor } =
        await import("@/features/auth/server/store-factor");
      expect(await storeFactor(db, crypto.randomUUID(), 0, null)).toBe(false);
    } finally {
      await db.$disconnect();
    }
  },
);
