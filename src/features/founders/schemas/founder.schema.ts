import { z } from "zod";
import { line, url, list, flag, order } from "@/lib/shared/validation";
const profile = (domain: string) =>
  url
    .refine(
      (v) => ["www." + domain, domain].includes(URL.parse(v)?.hostname ?? ""),
      "Check the profile domain",
    )
    .or(z.literal(""));
export const founderSchema = z.object({
  name: line,
  title: line,
  bio: z.string().trim().max(800),
  focusAreas: list,
  linkedinUrl: profile("linkedin.com"),
  githubUrl: profile("github.com"),
  isVisible: flag,
  sortOrder: order,
});
