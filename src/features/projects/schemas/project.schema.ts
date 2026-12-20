import { z } from "zod";
import {
  line,
  summary,
  slug,
  slugify,
  list,
  url,
  flag,
  order,
} from "@/lib/shared/validation";
export const projectSchema = z
  .object({
    title: line,
    slug: slug.or(z.literal("")),
    shortDescription: summary,
    technologies: list,
    category: line,
    liveUrl: url.or(z.literal("")),
    isFeatured: flag,
    isPublished: flag,
    sortOrder: order,
  })
  .transform((v) => ({ ...v, slug: v.slug || slugify(v.title) }))
  .refine((v) => slug.safeParse(v.slug).success, {
    path: ["slug"],
    message: "Enter a lowercase URL slug.",
  })
  .refine((v) => !v.isPublished || !!v.liveUrl, {
    path: ["liveUrl"],
    message: "A public HTTPS link is required to publish.",
  });
