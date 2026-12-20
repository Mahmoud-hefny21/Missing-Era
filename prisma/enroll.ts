import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { seal, proof } from "../src/features/auth/server/factor";
import { username } from "../src/features/users/schemas/username";
import { password } from "../src/features/users/schemas/user.schema";
import { hashPassword } from "../src/features/auth/server/password";
const db = new PrismaClient();
async function enroll() {
  const {
    ENROLL_USERNAME,
    ENROLL_SEED,
    ENROLL_CODE,
    MFA_KEY,
    RECOVERY_PASSWORD,
  } = process.env;
  const user = await db.user.findUniqueOrThrow({
    where: { username: username.parse(ENROLL_USERNAME) },
    select: { id: true, version: true, isActive: true, factor: true },
  });
  if (!user.isActive || !MFA_KEY || !ENROLL_SEED || !ENROLL_CODE) throw Error();
  if (user.factor && !RECOVERY_PASSWORD) throw Error();
  const factor = seal(ENROLL_SEED, user.id, MFA_KEY);
  const lastStep = proof(factor, user.id, MFA_KEY, ENROLL_CODE);
  if (lastStep === null) throw Error();
  const passwordHash = RECOVERY_PASSWORD
    ? await hashPassword(password.parse(RECOVERY_PASSWORD))
    : undefined;
  await db.$transaction([
    db.user.update({
      where: { id: user.id, version: user.version, isActive: true },
      data: {
        factor,
        lastStep,
        passwordHash,
        recoveryHashes: [],
        version: { increment: 1 },
      },
    }),
    db.adminSession.deleteMany({ where: { userId: user.id } }),
    db.activityLog.create({
      data: {
        entityType: "users",
        entityId: user.id,
        action: passwordHash
          ? "Operator recovery and MFA reset"
          : "Operator MFA enrollment",
        metadata: { outcome: "success" },
      },
    }),
  ]);
  console.log("Enrollment saved. Use the next authenticator code to sign in.");
}
enroll()
  .catch(() => {
    console.error(
      "Enrollment refused. Check operator inputs, active status and recovery procedure.",
    );
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
