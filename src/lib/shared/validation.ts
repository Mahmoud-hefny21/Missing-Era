import { z } from "zod";
export const line = z.string().trim().min(1).max(150);
export const email = z.email().max(254).toLowerCase();
export const phone = z
  .string()
  .trim()
  .regex(/^\+?[0-9 ()-]{7,24}$/)
  .or(z.literal(""));
export const url = z
  .string()
  .trim()
  .max(1024)
  .pipe(z.url({ protocol: /^https$/, hostname: z.regexes.domain }))
  .refine((s) => {
    const u = URL.parse(s);
    return (
      !!u &&
      !u.username &&
      !u.password &&
      !u.hostname.endsWith(".local") &&
      !u.port
    );
  }, "Enter a public HTTPS URL");
export const slugify = (s: string) =>
  s
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
export const slug = line.regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);
export const list = z
  .string()
  .max(2500)
  .transform((v) =>
    v
      .split("\n")
      .map((x) => x.trim())
      .filter(Boolean),
  )
  .pipe(z.array(z.string().max(250)).max(24));
export const order = z.coerce.number().int().min(0).max(99999);
export const flag = z.literal("on").optional().transform(Boolean);
export const summary = z.string().trim().min(1).max(400);
