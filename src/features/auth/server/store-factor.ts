import "server-only";
import { Prisma } from "@prisma/client";
import { env } from "@/lib/env/server-env";
// A pooled connection can have a different search_path from the Prisma schema.
// Only the fixed production identifier or a validated QA schema may enter SQL.
export async function storeFactor(
  tx: Prisma.TransactionClient,
  id: string,
  version: number,
  factor: string | null,
  actor?: { id: string; version: number },
) {
  const schema =
    new URL(env.DATABASE_URL).searchParams.get("schema") ?? "public";
  if (schema !== "public" && !/^qa_[0-9a-f]{20}$/.test(schema))
    throw Error("Unsupported schema");
  const routine = Prisma.raw('"' + schema + '".staff_factor');
  const [result] = await tx.$queryRaw<
    { ok: boolean }[]
  >`SELECT ${routine}(${id}::text,${version}::integer,${factor}::text,${actor?.id ?? null}::text,${actor?.version ?? null}::integer) AS ok`;
  return result.ok;
}
