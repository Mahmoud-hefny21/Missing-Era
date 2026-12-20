import { z } from "zod";
import { budgets, timelines, methods } from "../options";

export const contactSchema = z
  .strictObject({
    requestId: z.uuid(),
    website: z.literal(""),
    fullName: z
      .string()
      .trim()
      .min(2, "Please enter your full name (at least 2 characters).")
      .max(150, "Full name must be 150 characters or fewer."),
    email: z
      .string()
      .trim()
      .min(1, "Please enter your email address.")
      .pipe(z.email("Please enter a valid email address."))
      .pipe(z.string().max(254, "Email address is too long.").toLowerCase()),
    phone: z
      .string()
      .trim()
      .refine(
        (v) =>
          v === "" ||
          (/^\+?[0-9 ()-]{7,24}$/.test(v) && v.replace(/\D/g, "").length >= 7),
        "Enter a valid phone number (7–24 digits, optional + prefix).",
      ),
    company: z
      .string()
      .trim()
      .max(150, "Company name must be 150 characters or fewer."),
    service: z
      .string()
      .trim()
      .min(1, "Please select a service.")
      .max(150, "Please select a valid service.")
      .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Please select a valid service."),
    budgetRange: z.enum(budgets, {
      error: "Please select a valid budget range.",
    }),
    timeline: z.enum(timelines, { error: "Please select a valid timeline." }),
    preferredContactMethod: z.enum(methods, {
      error: "Please choose a preferred contact method.",
    }),
    date: z.iso.date("Please choose a valid date.").or(z.literal("")),
    time: z
      .string()
      .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Please choose a valid time.")
      .or(z.literal("")),
    projectDescription: z
      .string()
      .trim()
      .min(10, "Please describe your project in at least 10 characters.")
      .max(4000, "Project description must be 4,000 characters or fewer."),
    notes: z
      .string()
      .trim()
      .max(1500, "Additional notes must be 1,500 characters or fewer."),
    consent: z.literal("on", {
      error: "Please confirm we may contact you regarding this inquiry.",
    }),
  })
  .superRefine((v, c) => {
    if (Boolean(v.date) !== Boolean(v.time)) {
      c.addIssue({
        code: "custom",
        path: [v.date ? "time" : "date"],
        message: "Please choose both a preferred date and time.",
      });
    }
    if (v.preferredContactMethod !== "Email" && !v.phone) {
      c.addIssue({
        code: "custom",
        path: ["phone"],
        message: `Phone number is required when preferring ${v.preferredContactMethod}.`,
      });
    }
  });
