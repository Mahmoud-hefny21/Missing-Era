import "server-only";
import sharp from "sharp";
import { v2 as cloud } from "cloudinary";
import { env } from "@/lib/env/server-env";
cloud.config({
  cloud_name: env.CLOUDINARY_CLOUD_NAME,
  api_key: env.CLOUDINARY_API_KEY,
  api_secret: env.CLOUDINARY_API_SECRET,
  secure: true,
});
const folder = "missing-era/";
export async function discard(id?: string) {
  if (!id || !/^missing-era\/(projects|founders)\/[0-9a-f-]{36}$/.test(id))
    return;
  try {
    await cloud.uploader.destroy(id, { invalidate: true });
  } catch {
    console.warn("Cloudinary cleanup pending", id);
  }
}
export async function normalize(file: File) {
  if (file.size > 4000000) throw Error("size");
  const image = sharp(await file.arrayBuffer(), {
    limitInputPixels: 16000000,
    failOn: "warning",
  });
  const m = await image.metadata();
  if (
    !["jpeg", "png", "webp"].includes(m.format) ||
    file.type !== "image/" + m.format ||
    (m.pages ?? 1) > 1 ||
    Math.max(m.width, m.height) > 6000 ||
    Math.min(m.width, m.height) < 64
  )
    throw Error("format");
  return image
    .rotate()
    .resize(1920, 1920, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 88 })
    .toBuffer();
}
export async function upload(data: Buffer, area: string) {
  if (area !== "projects" && area !== "founders")
    throw Error("Invalid media area");
  const public_id = folder + area + "/" + crypto.randomUUID();
  const result = await cloud.uploader.upload(
    "data:image/webp;base64," + data.toString("base64"),
    {
      public_id,
      asset_folder: "missing-era",
      overwrite: false,
      resource_type: "image",
      allowed_formats: ["webp"],
      timeout: 25000,
    },
  );
  if (
    result.public_id !== public_id ||
    result.format !== "webp" ||
    result.resource_type !== "image" ||
    !result.secure_url.endsWith("/" + public_id + ".webp") ||
    !result.secure_url.startsWith(
      "https://res.cloudinary.com/" +
        env.CLOUDINARY_CLOUD_NAME +
        "/image/upload/",
    )
  )
    throw Error("Image verification failed");
  return { cloudinaryPublicId: result.public_id, url: result.secure_url };
}
