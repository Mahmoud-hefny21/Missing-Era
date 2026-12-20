import "server-only";
import { cache } from "react";
import { unstable_cache, revalidateTag } from "next/cache";
import { createHash } from "node:crypto";
import { env } from "@/lib/env/server-env";

// A build may be used against multiple branches or isolated test schemas.
const scope = createHash("sha256").update(env.DATABASE_URL).digest("hex");
const tags = ["services", "projects", "founders", "site"] as const;
type Tag = (typeof tags)[number];
const key = (tag: string) => "public-v1:" + scope + ":" + tag;

// Only use with fixed, anonymous, published projections. Never pass a request or a session.
export function publicRead<T>(
  tag: Tag,
  load: () => Promise<T>,
  variant = "all",
) {
  let pending: Promise<T> | undefined;
  const read = unstable_cache(
    async () => {
      // Coalesce concurrent database reads on a miss. Never retain failures.
      return (pending ??= Promise.resolve()
        .then(load)
        .finally(() => {
          pending = undefined;
        }));
    },
    [key(tag), variant],
    { tags: [key(tag)], revalidate: 300 },
  );
  return cache(read);
}
export function expirePublic(area: string) {
  const tag = area === "content" || area === "settings" ? "site" : area;
  if (tags.some((t) => t === tag)) revalidateTag(key(tag), { expire: 0 });
}
