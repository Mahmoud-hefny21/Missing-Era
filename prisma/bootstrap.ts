import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/features/auth/server/password";
import { password } from "../src/features/users/schemas/user.schema";
import { founders } from "../src/features/users/founders";
import { username } from "../src/features/users/schemas/username";
const db = new PrismaClient();
class SetupError extends Error {}
async function bootstrap() {
  const owner = founders[0];
  const address = username.parse(
    process.env.ADMIN_BOOTSTRAP_USERNAME ?? owner.username,
  );
  const schema = process.env.QA_SCHEMA;
  if (
    address !== owner.username &&
    (!schema ||
      !/^qa_[a-f0-9]{20}$/.test(schema) ||
      new URL(process.env.DATABASE_URL!).searchParams.get("schema") !== schema)
  )
    throw new SetupError(
      "Unexpected bootstrap username. Check the operator configuration.",
    );
  const initialized =
    "An administrator already exists. Bootstrap is locked. Open /admin/login.";
  if (process.argv.includes("--check")) {
    await db.$transaction(
      async (tx) => {
        if (await tx.user.count()) throw new SetupError(initialized);
        const [rights] = await tx.$queryRaw<{ allowed: boolean }[]>`
        SELECT has_table_privilege('public."User"', 'INSERT')
          AND has_table_privilege('public."ActivityLog"', 'INSERT') AS allowed`;
        if (!rights.allowed)
          throw new SetupError("Check the operator database permissions.");
      },
      { isolationLevel: "Serializable", timeout: 15000 },
    );
    console.log("Database ready for first administrator.");
    return;
  }
  const input = password.safeParse(process.env.ADMIN_BOOTSTRAP_PASSWORD);
  if (!input.success)
    throw new SetupError(
      "Password rejected. Use 14-128 characters with at least 7 distinct characters. Avoid password, 123456, qwerty and missingera anywhere in it.",
    );
  const passwordHash = await hashPassword(input.data);
  await db.$transaction(
    async (tx) => {
      if (await tx.user.count()) throw new SetupError(initialized);
      const user = await tx.user.create({
        data: {
          username: address,
          passwordHash,
          name: address === owner.username ? owner.name : "Administrator",
          role: "SUPER_ADMIN",
        },
      });
      await tx.activityLog.create({
        data: {
          userId: user.id,
          entityId: user.id,
          metadata: { outcome: "success" },
          entityType: "users",
          action: "Initial administrator created",
        },
      });
    },
    { isolationLevel: "Serializable", timeout: 15000 },
  );
  console.log(
    "Administrator created. Open /admin/login and choose Set up Google Authenticator.",
  );
}
bootstrap()
  .catch((error) => {
    const code = error?.code ?? error?.errorCode;
    if (error instanceof SetupError) console.error(error.message);
    else if (typeof code === "string" && /^P\d{4}$/.test(code))
      console.error(
        "Database error " +
          code +
          ". Check administrator status before retrying.",
      );
    else
      console.error(
        "Setup could not finish. Check the database and operator configuration.",
      );
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
