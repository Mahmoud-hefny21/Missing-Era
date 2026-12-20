import "server-only";
import { change, saved, type Change } from "@/features/auth/server/mutation";
import { projectSchema } from "../schemas/project.schema";
import { invalid, problem } from "@/lib/server/security/boundary";
import { db } from "@/lib/server/db/prisma";
import { discard } from "@/lib/server/cloudinary/upload";
import { withImage } from "@/features/auth/server/media";
export async function mutate(input: Change) {
  const { id, form, remove } = input;
  const previous = id
    ? await db.project.findUnique({
        where: { id },
        select: {
          cloudinaryPublicId: true,
          coverImageUrl: true,
          updatedAt: true,
        },
      })
    : null;
  if (id && !previous) return problem("Record not found.", 404);
  if (remove && id && previous) {
    await change(input, "Deleted", (tx) =>
      tx.project.delete({ where: { id, updatedAt: previous.updatedAt } }),
    );
    await discard(previous.cloudinaryPublicId);
    return saved("Deleted");
  }
  const parsed = projectSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return invalid(parsed.error);
  return withImage(input, previous?.cloudinaryPublicId, async (image) => {
    const data = {
      ...parsed.data,
      ...(image
        ? {
            cloudinaryPublicId: image.cloudinaryPublicId,
            coverImageUrl: image.url,
          }
        : {}),
    };
    if (data.isPublished && !image && !previous?.coverImageUrl)
      return problem("Upload a cover image before publishing.");
    await change(
      input,
      (id ? "Updated" : "Created") +
        (data.isPublished ? " · published" : " · draft"),
      (tx) =>
        id && previous
          ? tx.project.update({
              where: { id, updatedAt: previous.updatedAt },
              data,
            })
          : tx.project.create({ data }),
    );
    return saved();
  });
}
