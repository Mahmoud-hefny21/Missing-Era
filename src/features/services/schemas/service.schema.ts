import { iconKeys } from "../options";
import { z } from "zod";
import {
  line,
  summary,
  slug,
  list,
  flag,
  order,
} from "@/lib/shared/validation";
export const serviceSchema = z.object({
  title: line,
  slug,
  shortDescription: summary,
  description: summary,
  deliverables: list.refine((v) => v.length > 0),
  iconKey: z.enum(iconKeys),
  isActive: flag,
  sortOrder: order,
});
