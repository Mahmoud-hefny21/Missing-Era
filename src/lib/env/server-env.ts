import "server-only";
import { z } from "zod";
function validDatabase(value: string) {
  const u = URL.parse(value);
  return (
    !!u &&
    ["postgresql:", "postgres:"].includes(u.protocol) &&
    (["localhost", "127.0.0.1"].includes(u.hostname) ||
      ["require", "verify-ca", "verify-full"].includes(
        u.searchParams.get("sslmode") || "",
      ))
  );
}
const config = z
  .object({
    DATABASE_URL: z.url().refine(validDatabase),
    DIRECT_URL: z.url().refine(validDatabase),
    MFA_KEY: z.string().regex(/^[0-9a-f]{64}$/i),
    AUTH_SECRET: z.string().min(48),
    NEXT_PUBLIC_SITE_URL: z.url().refine((value) => {
      const u = URL.parse(value);
      return (
        !!u &&
        value === u.origin &&
        (u.protocol === "https:" ||
          (u.protocol === "http:" &&
            u.hostname === "localhost" &&
            !process.env.VERCEL))
      );
    }),
    CLOUDINARY_CLOUD_NAME: z.string().optional(),
    CLOUDINARY_API_KEY: z.string().optional(),
    CLOUDINARY_API_SECRET: z.string().optional(),
    RESEND_API_KEY: z.string().optional(),
    EMAIL_FROM: z
      .string()
      .max(254)
      .regex(/^[^\r\n]*$/)
      .optional(),
    CONTACT_NOTIFICATION_EMAIL: z.union([z.email(), z.literal("")]).optional(),
  })
  .safeParse(process.env);
if (!config.success)
  throw Error(
    "Invalid server configuration: " +
      config.error.issues.map((i) => i.path[0]).join(", "),
  );
export const env = config.data;
