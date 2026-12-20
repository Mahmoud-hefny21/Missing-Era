import { username } from "./username";
import { staffRoles } from "../roles";
import { z } from "zod";
import { line, flag } from "../../../lib/shared/validation";
export const password = z
  .string()
  .min(14)
  .max(128)
  .refine(
    (p) =>
      new Set(p).size >= 7 && !/password|123456|qwerty|missingera/i.test(p),
    "Choose a less predictable password",
  );
export const userSchema = z.object({
  username,
  name: line,
  password: password.or(z.literal("")),
  role: z.enum(staffRoles),
  isActive: flag,
});
