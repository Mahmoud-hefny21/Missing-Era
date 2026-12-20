import { PrismaClient } from "@prisma/client";
import { expect, test } from "vitest";
import { hashPassword } from "../../src/features/auth/server/password";

test.runIf(!!process.env.QA_SCHEMA)(
  "staff creation uses only runtime insert columns and leaves MFA initialization to PostgreSQL",
  async () => {
    const schema = process.env.QA_SCHEMA!;
    if (
      !/^qa_[0-9a-f]{20}$/.test(schema) ||
      new URL(process.env.DATABASE_URL!).searchParams.get("schema") !== schema
    )
      throw Error("QA only");
    const db = new PrismaClient({ log: [{ emit: "event", level: "query" }] });
    let columns: string[] = [];
    db.$on("query", ({ query }) => {
      const match = query.match(/INSERT INTO .*?"User"\s*\(([^)]+)\)/);
      if (match) columns = match[1].replaceAll('"', "").split(/,\s*/);
    });
    const rollback = new Error("Rollback QA fixture");
    try {
      const passwordHash = await hashPassword(crypto.randomUUID());
      await expect(
        db.$transaction(
          async (tx) => {
            const { id } = await tx.user.create({
              data: {
                username: "qa-" + crypto.randomUUID(),
                name: "QA",
                role: "SUPER_ADMIN",
                isActive: true,
                passwordHash,
              },
              select: { id: true },
            });
            const state = await tx.user.findUniqueOrThrow({
              where: { id },
              select: { factor: true, recoveryHashes: true, lastStep: true },
            });
            expect(state).toEqual({
              factor: null,
              recoveryHashes: [],
              lastStep: -1,
            });
            throw rollback;
          },
          { timeout: 12000 },
        ),
      ).rejects.toBe(rollback);
      expect(columns.sort()).toEqual(
        [
          "id",
          "createdAt",
          "updatedAt",
          "name",
          "username",
          "passwordHash",
          "role",
          "isActive",
          "version",
        ].sort(),
      );
    } finally {
      await db.$disconnect();
    }
  },
  30000,
);
