import { content } from "@/config/defaults";
import "server-only";
import { change, saved, type Change } from "@/features/auth/server/mutation";
import { contentSchema, settingsSchema } from "../schemas/settings.schema";
import { invalid, problem } from "@/lib/server/security/boundary";
export async function mutate(input: Change) {
  const key = input.area;
  if (input.remove) {
    if (
      key !== "content" ||
      input.id !== "content" ||
      input.actor.role !== "SUPER_ADMIN"
    )
      return problem("Access denied", 403);
    await change(input, "Removed content overrides", (tx) =>
      tx.siteSetting.upsert({
        where: { key },
        update: { value: contentSchema.parse(content) },
        create: { key, value: contentSchema.parse(content) },
      }),
    );
    return saved("Default content restored.");
  }
  const parsed = (key === "content" ? contentSchema : settingsSchema).safeParse(
    Object.fromEntries(input.form),
  );
  if (!parsed.success) return invalid(parsed.error);
  const value = parsed.data;
  await change(input, "Updated", (tx) =>
    tx.siteSetting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    }),
  );
  return saved();
}
