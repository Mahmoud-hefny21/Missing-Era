import { z } from "zod";
import { line, url, phone, email, summary } from "@/lib/shared/validation";
export const settingsSchema = z.object({
  email: email.or(z.literal("")),
  phone,
  whatsapp: phone,
  linkedin: url.or(z.literal("")),
  github: url.or(z.literal("")),
  instagram: url.or(z.literal("")),
  timezone: line.refine(
    (t) => Intl.supportedValuesOf("timeZone").includes(t) || t === "UTC",
    "Use an IANA time zone",
  ),
  seoTitle: line,
  seoDescription: summary,
});
export const contentSchema = z.object({
  eyebrow: line,
  headline: line,
  description: summary,
  servicesLabel: line.max(35),
  projectsLabel: line.max(35),
  consultationLabel: line.max(35),
  introduction: summary,
  mission: summary,
  vision: summary,
  footer: summary,
});
