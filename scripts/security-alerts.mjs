import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { setTimeout as sleep } from "node:timers/promises";
import assert from "node:assert/strict";
const rules = [
  ["login-failures", 4, { entityType: "auth", action: "Login failed" }],
  ["access-denials", 3, { entityType: "auth", action: "Access denied" }],
  ["throttling", 1, { entityType: "auth", action: "Login throttled" }],
  ["staff-account-change", 1, { entityType: "users" }],
  ["mail-failure", 1, { entityType: "email", action: { endsWith: " failed" } }],
  ["staff-recovery", 1, { action: "Operator recovery and MFA reset" }],
];
function evaluate(counts) {
  return rules.flatMap(([event, limit], index) =>
    counts[index] >= limit ? [{ event, count: counts[index] }] : [],
  );
}
if (process.argv.includes("--self-test")) {
  assert.deepEqual(evaluate([3, 2, 0, 0, 0, 0]), []);
  assert.equal(evaluate([4, 3, 1, 1, 1, 1]).length, 6);
  console.log("Threshold tests passed");
  process.exit(0);
}
const db = new PrismaClient({ errorFormat: "minimal" });
const watch = process.argv.includes("--watch");
let previous = "";
async function check() {
  const createdAt = { gte: new Date(Date.now() - 15 * 60000) };
  const counts = await db.$transaction(
    rules.map(([, , where]) =>
      db.activityLog.count({ where: { ...where, createdAt } }),
    ),
  );
  const alerts = evaluate(counts);
  const current = JSON.stringify(alerts);
  if (current !== previous || !watch)
    console.log(
      JSON.stringify({
        time: new Date(),
        state: alerts.length ? "alert" : "clear",
        alerts,
      }),
    );
  previous = current;
  if (!watch && alerts.length) process.exitCode = 2;
}
try {
  do {
    try {
      await check();
    } catch {
      console.error(
        JSON.stringify({
          time: new Date(),
          state: "alert",
          event: "monitor-unavailable",
        }),
      );
      previous = "";
      if (!watch) process.exitCode = 1;
    }
    if (watch) await sleep(60000);
  } while (watch);
} finally {
  await db.$disconnect();
}
