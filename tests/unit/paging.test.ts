import { it, expect } from "vitest";
import { paging } from "@/lib/server/db/page";
import { initial, pageOf, size } from "@/lib/shared/page";
it("bounds pages and treats wildcard characters in search as text", () => {
  expect(paging({ ...initial, page: 2 }).limit).toEqual({ skip: 20, take: 11 });
  expect(paging({ ...initial, query: "_%" }).term).toBe("\\_\\%");
  expect(() => paging({ ...initial, page: -2 })).toThrow();
  expect(paging({ ...initial, reverse: true }, true).direction).toBe("asc");
});

it("keeps the pagination lookahead out of rendered rows", () => {
  const rows = Array.from({ length: size + 1 }, (_, id) => id);
  const page = pageOf(rows, (id) => id);
  expect(page.more).toBe(true);
  expect(page.items).toEqual(rows.slice(0, size));
  expect(pageOf(page.items, (id) => id).more).toBe(false);
  expect(pageOf([], (id) => id)).toEqual({ items: [], more: false });
});
