import "server-only";
import { change, saved, type Change } from "@/features/auth/server/mutation";
import { founderSchema } from "../schemas/founder.schema";
import { invalid, problem } from "@/lib/server/security/boundary";
import { db } from "@/lib/server/db/prisma";
import { discard } from "@/lib/server/cloudinary/upload";
import { withImage } from "@/features/auth/server/media";
export async function mutate(input: Change) {
  const { id, form, remove } = input;
  const previous = id
    ? await db.founder.findUnique({
        where: { id },
        select: { updatedAt: true, cloudinaryPublicId: true },
      })
    : null;
  if (id && !previous) return problem("Record not found.", 404);
  if (remove && id && previous) {
    await change(input, "Deleted", (tx) =>
      tx.founder.delete({ where: { id, updatedAt: previous.updatedAt } }),
    );
    await discard(previous.cloudinaryPublicId);
    return saved("Deleted");
  }
  const parsed = founderSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return invalid(parsed.error);
  return withImage(input, previous?.cloudinaryPublicId, async (image) => {
    const data = {
      ...parsed.data,
      ...(image
        ? { cloudinaryPublicId: image.cloudinaryPublicId, photoUrl: image.url }
        : {}),
    };

    await change(input, id ? "Updated" : "Created", (tx) =>
      id && previous
        ? tx.founder.update({
            where: { id, updatedAt: previous.updatedAt },
            data,
          })
        : tx.founder.create({ data }),
    );
    return saved();
  });
}
