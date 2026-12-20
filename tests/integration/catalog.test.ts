import { expect, test,vi } from "vitest";
import { visibleFounders } from "@/features/founders/server/founder.queries";
import { published } from "@/features/projects/server/project.queries";
import { activeServices } from "@/features/services/server/service.queries";
// Database contract only. Browser tests exercise Next's persistent data cache.
vi.mock("next/cache",()=>({unstable_cache:(read:unknown)=>read}))
test.runIf(!!process.env.QA_SCHEMA)(
  "public queries only return visible records",
  async () => {
    const [rows, founders, services] = await Promise.all([
      published(),
      visibleFounders(),
      activeServices(),
    ]);
    expect(services.length).toBe(5);
    expect(founders.length).toBe(3);
    expect(rows.every((p) => p.isPublished)).toBe(true);
  },
);