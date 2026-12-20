import { test, expect } from "vitest";
import { PrismaClient } from "@prisma/client";
import { Secret } from "otpauth";
import { hashPassword } from "../../src/features/auth/server/password";
import { authenticator } from "../../src/features/auth/server/factor";
import { verify } from "@node-rs/argon2";
import { spawnSync } from "node:child_process";
test.runIf(!!process.env.QA_SCHEMA)(
  "operator enrollment and recovery rotate version and require a new password",
  async () => {
    const schema = process.env.QA_SCHEMA!;
    if (
      !/^qa_[0-9a-f]{20}$/.test(schema) ||
      [process.env.DATABASE_URL, process.env.DIRECT_URL].some(
        (value) => new URL(value!).searchParams.get("schema") !== schema,
      )
    )
      throw Error("QA only");
    const db = new PrismaClient();
    const username = "enroll-" + crypto.randomUUID() + "@example.invalid";
    const user = await db.user.create({
      data: {
        username,
        name: "Enrollment QA",
        passwordHash: await hashPassword(crypto.randomUUID()),
        role: "SALES_MANAGER",
      },
    });
    const run = (password = "") => {
      const seed = new Secret({ size: 20 }).base32;
      return spawnSync(
        process.execPath,
        ["--import", "tsx", "prisma/enroll.ts"],
        {
          env: {
            ...process.env,
            ENROLL_USERNAME: username,
            ENROLL_SEED: seed,
            ENROLL_CODE: authenticator(seed).generate(),
            RECOVERY_PASSWORD: password,
          },
          timeout: 25000,
          stdio: "ignore",
        },
      ).status;
    };
    try {
      expect(run()).toBe(0);
      expect(run()).toBe(1);
      const password = crypto.randomUUID();
      expect(run(password)).toBe(0);
      const row = await db.user.findUniqueOrThrow({ where: { id: user.id } });
      expect(row.version).toBe(2);
      expect(await verify(row.passwordHash, password)).toBe(true);
      expect(row.lastStep).toBeGreaterThan(0);
    } finally {
      await db.user.delete({ where: { id: user.id, username } });
      await db.$disconnect();
    }
  },
  90000,
);
