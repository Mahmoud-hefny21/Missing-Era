import "server-only";
import { discard, normalize, upload } from "@/lib/server/cloudinary/upload";
import { problem } from "@/lib/server/security/boundary";
import type { Change } from "./mutation";
export async function withImage(
  input: Change,
  old: string | undefined,
  write: (image?: Awaited<ReturnType<typeof upload>>) => Promise<Response>,
) {
  const file = input.form.get("image");
  let media: Awaited<ReturnType<typeof upload>> | undefined;
  if (file instanceof File && file.size && !input.remove) {
    const bytes = await normalize(file).catch(() => null);
    if (!bytes)
      return problem(
        "Use a valid JPEG, PNG or WebP, 64–6000 px, up to 16 MP and 4 MB.",
        422,
      );
    try {
      media = await upload(bytes, input.area);
    } catch {
      console.warn("Upload failed", input.area);
      return problem(
        "Image upload failed. Your existing image is unchanged.",
        503,
      );
    }
  }
  const response = await write(media).catch(async (error) => {
    if (media && ["P2002", "P2025", "P2034"].includes(error.code))
      await discard(media.cloudinaryPublicId);
    throw error;
  });
  if (response.ok && (media || input.remove)) await discard(old);
  else if (!response.ok && media) await discard(media.cloudinaryPublicId);
  return response;
}
