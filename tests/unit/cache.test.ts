import { it, expect, vi } from "vitest";
import { publicRead, expirePublic } from "@/lib/server/db/public-cache";
import { revalidateTag } from "next/cache";
vi.mock("next/cache", () => ({
  unstable_cache: (read: unknown) => read,
  revalidateTag: vi.fn(),
}));
vi.mock("@/lib/env/server-env", () => ({
  env: { DATABASE_URL: "postgres://localhost/isolated" },
}));
it("deduplicates concurrent misses but releases rejected work", async () => {
  const load = vi
    .fn()
    .mockRejectedValueOnce(new Error("offline"))
    .mockResolvedValue(1);
  const read = publicRead("projects", load);
  await Promise.allSettled([read(), read(), read()]);
  expect(load).toHaveBeenCalledTimes(1);
  expect(await read()).toBe(1);
  expect(load).toHaveBeenCalledTimes(2);
});
it("restricts immediate invalidation to the public catalog and settings", () => {
  for (const area of ["inquiries", "users", "activity"]) expirePublic(area);
  expect(revalidateTag).not.toHaveBeenCalled();
  for (const area of [
    "projects",
    "services",
    "founders",
    "settings",
    "content",
  ])
    expirePublic(area);
  expect(revalidateTag).toHaveBeenCalledTimes(5);
  expect(revalidateTag).toHaveBeenCalledWith(expect.stringMatching(/:site$/), {
    expire: 0,
  });
});
