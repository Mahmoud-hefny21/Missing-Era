import { z } from "zod";
import { username } from "@/features/users/schemas/username";
export const loginSchema = z.strictObject({
  csrfToken: z.string().max(256).optional(),
  callbackUrl: z.string().max(2048).optional(),
  redirect: z.string().optional(),
  redirectTo: z.string().optional(),
  json: z.string().optional(),
  username,
  code: z.string().regex(/^(?:\d{6}|[a-f0-9]{32})$/i),
  password: z.string().min(1).max(128),
});
