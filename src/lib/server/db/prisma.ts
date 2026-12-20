import "server-only";
import { PrismaClient } from "@prisma/client";
import "@/lib/env/server-env";
const shared = globalThis as typeof globalThis & { database?: PrismaClient };
export const db = (shared.database ??= new PrismaClient({
  errorFormat: "minimal",
}));
