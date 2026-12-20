import { boundary, failure, problem } from "@/lib/server/security/boundary";
import { throttle } from "@/lib/server/security/rate-limit";
import { submit } from "@/features/contact/server/submit";
export async function POST(req: Request) {
  try {
    const denied = boundary(req);
    if (denied) return denied;
    if ((await throttle(req, "contact", 5)).blocked)
      return problem("Too many requests. Please try again in 15 minutes.", 429);
    return await submit(await req.json().catch(() => null));
  } catch (e) {
    return failure(e);
  }
}
