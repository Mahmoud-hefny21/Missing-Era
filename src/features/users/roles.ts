import type { Role } from "@prisma/client";
export const staffRoles = [
  "CONTENT_MANAGER",
  "SALES_MANAGER",
  "SUPER_ADMIN",
] as const satisfies readonly Role[];
