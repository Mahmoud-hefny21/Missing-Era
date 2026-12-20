import "server-only";
import { env } from "@/lib/env/server-env";
import { validationFields } from "@/lib/shared/form-result";
import type { ZodError } from "zod";
export function problem(
  error: string,
  status = 400,
  fields?: Record<string, string>,
) {
  return Response.json({ error, fields }, { status });
}
export function invalid(err: ZodError) {
  return problem(
    "Please check the highlighted fields.",
    422,
    validationFields(err),
  );
}
export function boundary(req: Request, max = 40000) {
  if (req.headers.get("origin") !== new URL(env.NEXT_PUBLIC_SITE_URL).origin)
    return problem("Untrusted origin.", 403);
  if (
    !/^\d+$/.test(req.headers.get("content-length") ?? "") ||
    Number(req.headers.get("content-length")) > max
  )
    return problem("Request too large.", 413);
  const path = new URL(req.url).pathname;
  const type = req.headers
    .get("content-type")
    ?.split(";")[0]
    .trim()
    .toLowerCase();
  const types =
    path === "/api/contact"
      ? ["application/json"]
      : path.startsWith("/api/auth/")
        ? ["application/x-www-form-urlencoded", "application/json"]
        : ["application/x-www-form-urlencoded", "multipart/form-data"];
  if (!type || !types.includes(type))
    return problem("Unsupported content type.", 415);
}
export function failure(error: unknown) {
  const id = crypto.randomUUID();
  console.error(
    JSON.stringify({
      event: "request failure",
      id,
      time: Date.now(),
      type: error instanceof Error ? error.name : "unknown",
    }),
  );
  if (
    error &&
    typeof error === "object" &&
    "code" in error &&
    error.code === "P2002"
  )
    return problem("That value already exists. Check the unique fields.", 409);
  return problem(
    "Request could not be confirmed. Please try again. Reference " + id,
    503,
  );
}
