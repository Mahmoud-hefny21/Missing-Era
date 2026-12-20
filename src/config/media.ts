// Site images live in Cloudinary (missing-era/brand); the cloud name is passed in by next.config.
const base =
  "https://res.cloudinary.com/" +
  process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME +
  "/image/upload/";
export const brand = (id: string, transform = "") =>
  base + (transform && transform + "/") + "missing-era/brand/" + id + ".webp";
