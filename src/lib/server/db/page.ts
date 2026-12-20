import "server-only";
import { z } from "zod";
import { size, type Filters } from "@/lib/shared/page";
const schema = z.strictObject({
  query: z.string().max(254),
  status: z.string().max(40),
  group: z.string().max(150),
  page: z.int().min(0).max(100000),
  reverse: z.boolean(),
});
export function paging(input: Filters, newest = false) {
  const { query, status, group, page, reverse } = schema.parse(input);
  const direction: "asc" | "desc" = newest !== reverse ? "desc" : "asc";
  const term = query.trim().replace(/[\\%_]/g, "\\$&");
  return {
    status,
    group,
    direction,
    term,
    match: { contains: term, mode: "insensitive" as const },
    limit: { skip: size * page, take: size + 1 },
  };
}