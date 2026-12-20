import { test, expect, vi } from "vitest";
import { PrismaClient } from "@prisma/client";
import { spawnSync } from "node:child_process";
function isolated() {
  const schema = process.env.QA_SCHEMA!;
  if (
    !/^qa_[0-9a-f]{20}$/.test(schema) ||
    [process.env.DATABASE_URL, process.env.DIRECT_URL].some(
      (value) => new URL(value!).searchParams.get("schema") !== schema,
    )
  )
    throw Error("QA only");
  return new PrismaClient();
}
test.runIf(!!process.env.QA_SCHEMA)(
  "one-time bootstrap refuses to create a second administrator",
  async () => {
    const db = isolated();
    try {
      expect(
        await db.activityLog.count({
          where: { action: "Initial administrator created" },
        }),
      ).toBe(1);
      const count = await db.user.count({ where: { role: "SUPER_ADMIN" } });
      expect(count).toBeGreaterThan(0);
      const result = spawnSync(
        process.execPath,
        ["--import", "tsx", "prisma/bootstrap.ts"],
        {
          env: {
            ...process.env,
            ADMIN_BOOTSTRAP_USERNAME:
              "second-" + crypto.randomUUID() + "@example.invalid",
            ADMIN_BOOTSTRAP_PASSWORD: crypto.randomUUID(),
          },
          timeout: 20000,
          stdio: "ignore",
        },
      );
      expect(result.status).toBe(1);
      expect(await db.user.count({ where: { role: "SUPER_ADMIN" } })).toBe(
        count,
      );
    } finally {
      await db.$disconnect();
    }
  },
);
test.runIf(!!process.env.QA_SCHEMA)(
  "independent rate limit clients share one account bucket",
  async () => {
    const a = isolated(),
      b = isolated();
    const load = async (db: PrismaClient) => {
      vi.resetModules();
      vi.doMock("@/lib/server/db/prisma", () => ({ db }));
      return (await import("@/lib/server/security/rate-limit")).throttle;
    };
    try {
      const first = await load(a),
        second = await load(b);
      const id = crypto.randomUUID(),
        req = new Request("http://localhost:1515");
      vi.spyOn(Date, "now").mockReturnValue(Date.now());
      expect((await first(req, "qa-contract", 2, 15, id)).hits).toBe(1);
      expect((await second(req, "qa-contract", 2, 15, id)).hits).toBe(2);
      expect((await first(req, "qa-contract", 2, 15, id)).blocked).toBe(true);
      expect(
        (await second(req, "qa-contract", 2, 15, crypto.randomUUID())).blocked,
      ).toBe(false);
    } finally {
      vi.restoreAllMocks();
      vi.doUnmock("@/lib/server/db/prisma");
      await a.$disconnect();
      await b.$disconnect();
    }
  },
);
