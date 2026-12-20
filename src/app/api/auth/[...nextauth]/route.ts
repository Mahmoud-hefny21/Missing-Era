import { handlers } from "@/auth";
import { boundary } from "@/lib/server/security/boundary";
import type { NextRequest } from "next/server";
export const GET = handlers.GET;
export function POST(req: NextRequest) {
  return boundary(req) ?? handlers.POST(req);
}
