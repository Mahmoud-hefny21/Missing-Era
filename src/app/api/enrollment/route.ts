import { storeFactor } from "@/features/auth/server/store-factor";
import { NextRequest, NextResponse } from "next/server";
import { encode, decode } from "next-auth/jwt";
import QRCode from "qrcode";
import { Secret, TOTP } from "otpauth";
import { z } from "zod";
import { env } from "@/lib/env/server-env";
import { db } from "@/lib/server/db/prisma";
import { boundary, failure, problem } from "@/lib/server/security/boundary";
import { throttle } from "@/lib/server/security/rate-limit";
import { identify, denied } from "@/features/auth/server/credentials";
import { seal, proof } from "@/features/auth/server/factor";
import { recoverySet } from "@/features/auth/server/recovery";
import { username } from "@/features/users/schemas/username";
const credentials = z.strictObject({
  username,
  password: z.string().min(1).max(128),
});
const secure = env.NEXT_PUBLIC_SITE_URL.startsWith("https:");
const name = (secure ? "__Secure-" : "") + "era-enrollment";
const options = { secret: env.AUTH_SECRET, salt: name };
const cookie = {
  httpOnly: true,
  secure,
  sameSite: "strict" as const,
  path: "/api/enrollment",
};
const refuse = () =>
  problem("Enrollment unavailable. Check credentials and try again.", 403);
async function begin(req: NextRequest, input: unknown) {
  const row = await identify(
    req,
    credentials.safeParse(input).data,
    "MFA enrollment denied",
  );
  if (!row || row.factor) return refuse();
  const secret = new Secret({ size: 20 });
  const uri = new TOTP({
    issuer: "MISSING ERA",
    label: row.username,
    secret,
    digits: 6,
    period: 30,
  }).toString();
  const token = await encode({
    ...options,
    maxAge: 600,
    token: {
      sub: row.id,
      version: row.version,
      factor: seal(secret.base32, row.id, env.MFA_KEY),
    },
  });
  const res = NextResponse.json({
    qr: await QRCode.toDataURL(uri, { width: 320 }),
  });
  res.cookies.set(name, token, { ...cookie, maxAge: 600 });
  return res;
}
async function confirm(req: NextRequest, code: string) {
  if ((await throttle(req, "enrollment", 15)).blocked) return refuse();
  const token = await decode({
    ...options,
    token: req.cookies.get(name)?.value,
  }).catch(() => null);
  if (
    !token?.sub ||
    typeof token.version !== "number" ||
    typeof token.factor !== "string"
  )
    return refuse();
  const { sub: id, version, factor } = token;
  if ((await throttle(req, "confirm", 6, 10, id)).blocked) return refuse();
  const step = proof(factor, id, env.MFA_KEY, code);
  if (step === null) {
    await denied("MFA verification failed", id);
    return refuse();
  }
  const { codes, hashes } = recoverySet(id);
  const ok = await db.$transaction(
    async (tx) => {
      if (!(await storeFactor(tx, id, version, factor))) return false;
      await tx.user.update({
        where: { id, version },
        data: {
          version: { increment: 1 },
          lastStep: step,
          recoveryHashes: hashes,
        },
        select: { id: true },
      });
      await tx.adminSession.deleteMany({ where: { userId: id } });
      await tx.activityLog.create({
        data: {
          userId: id,
          entityId: id,
          entityType: "users",
          action: "MFA enrolled",
          metadata: { outcome: "success" },
        },
      });
      return true;
    },
    { timeout: 12000 },
  );
  if (!ok) return refuse();
  const res = new NextResponse(codes.join("\n"), {
    headers: {
      "Content-Type": "text/plain",
      "Cache-Control": "private, no-store",
      "Content-Disposition": 'attachment; filename="missing-era-recovery.txt"',
    },
  });
  res.cookies.set(name, "", { ...cookie, maxAge: 0 });
  return res;
}
export async function POST(req: NextRequest) {
  try {
    const blocked = boundary(req, 4096);
    if (blocked) return blocked;
    const input = Object.fromEntries(await req.formData());
    return typeof input.code === "string"
      ? await confirm(req, input.code)
      : await begin(req, input);
  } catch (e) {
    return failure(e);
  }
}
