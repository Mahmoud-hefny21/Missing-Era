import "server-only";
import { change, saved, type Change } from "@/features/auth/server/mutation";
import { serviceSchema } from "../schemas/service.schema";
import { invalid, problem } from "@/lib/server/security/boundary";
import { db } from "@/lib/server/db/prisma";

export async function mutate(input: Change) {
  const { id, form, remove } = input;
  const previous = id
    ? await db.service.findUnique({
        where: { id },
        select: { updatedAt: true },
      })
    : null;
  if (id && !previous) return problem("Record not found.", 404);
  if (remove && id && previous) {
    await change(input, "Deleted", (tx) =>
      tx.service.delete({ where: { id, updatedAt: previous.updatedAt } }),
    );

    return saved("Deleted");
  }
  const parsed = serviceSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return invalid(parsed.error);

  const data = parsed.data;

  await change(input, id ? "Updated" : "Created", (tx) =>
    id && previous
      ? tx.service.update({
          where: { id, updatedAt: previous.updatedAt },
          data,
        })
      : tx.service.create({ data }),
  );
  return saved();
}
