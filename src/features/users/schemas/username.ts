import { z } from "zod";
export const username = z
  .string()
  .trim()
  .toLowerCase()
  .min(3)
  .max(254)
  .regex(/^[a-z0-9][a-z0-9._@+-]*$/, "Enter a valid internal username.");
