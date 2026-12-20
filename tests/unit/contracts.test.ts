import { test, expect } from "vitest";
import { allows } from "@/features/auth/server/permissions";
import { contactSchema } from "@/features/contact/schemas/contact.schema";
import { projectSchema } from "@/features/projects/schemas/project.schema";
import { url, slugify } from "@/lib/shared/validation";
import { meeting } from "@/lib/shared/meeting";
test("roles are limited by domain", () => {
  expect(allows("CONTENT_MANAGER", "inquiries")).toBe(false);
  expect(allows("SALES_MANAGER", "users")).toBe(false);
  expect(allows("SALES_MANAGER", "inquiries")).toBe(true);
  expect(allows("SUPER_ADMIN", "activity")).toBe(true);
});
test("reject unsafe URLs", () => {
  for (const value of [
    "javascript:alert(1)",
    "data:foo",
    "http://example.com",
    "https://localhost",
    "https://127.0.0.1",
    "https://user@example.com",
  ])
    expect(url.safeParse(value).success).toBe(false);
});
test("draft slug and publication", () => {
  expect(slugify(" A & B ")).toBe("a-b");
  const row = {
    title: "One",
    slug: "",
    shortDescription: "Work",
    technologies: "JS",
    category: "Web",
    liveUrl: "",
    sortOrder: "1",
  };
  expect(projectSchema.parse(row).slug).toBe("one");
  expect(projectSchema.safeParse({ ...row, isPublished: "on" }).success).toBe(
    false,
  );
});
test("contact requires consent and rejects bots", () => {
  const input = {
    requestId: crypto.randomUUID(),
    website: "",
    fullName: "QA Person",
    email: "qa@example.com",
    phone: "",
    company: "",
    service: "ai",
    budgetRange: "",
    timeline: "",
    preferredContactMethod: "Email",
    date: "",
    time: "",
    projectDescription: "Some requirements",
    notes: "",
    consent: "on",
  };
  expect(contactSchema.safeParse(input).success).toBe(true);
  for (const change of [
    { website: "spam" },
    { consent: "" },
    { email: "bad" },
    { phone: "-------", preferredContactMethod: "Phone" },
    { phone: "(+1) 12-34" },
    { service: "x".repeat(151) },
    { date: "2030-01-01" },
    { projectDescription: "x".repeat(4001) },
  ])
    expect(contactSchema.safeParse({ ...input, ...change }).success).toBe(
      false,
    );
});
test("Cairo winter time converts to UTC", () =>
  expect(meeting("2027-01-01T10:00", "Africa/Cairo")?.getUTCHours()).toBe(8));
