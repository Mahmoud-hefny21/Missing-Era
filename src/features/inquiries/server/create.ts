import "server-only";
import { change, saved, type Change } from "@/features/auth/server/mutation";
import { contactSchema } from "@/features/contact/schemas/contact.schema";
import { site } from "@/features/settings/server/site.queries";
import { invalid } from "@/lib/server/security/boundary";
export async function createInquiry(input: Change) {
  const form = input.form;
  const parsed = contactSchema.safeParse({
    requestId: crypto.randomUUID(),
    website: "",
    date: "",
    time: "",
    notes: "",
    budgetRange: "",
    timeline: "",
    phone: "",
    company: "",
    preferredContactMethod: "Email",
    fullName: form.get("fullName"),
    email: form.get("email"),
    service: form.get("service"),
    projectDescription: form.get("projectDescription"),
    consent: form.get("consent"),
  });
  if (!parsed.success) return invalid(parsed.error);
  const { date, time, website, consent, ...data } = parsed.data;
  if (date || time || website || !consent) throw Error();
  const { settings } = await site();
  await change(input, "Created with contact permission", async (tx) => {
    const service = await tx.service.findFirstOrThrow({
      where: { slug: data.service, isActive: true },
      select: { title: true },
    });
    return tx.inquiry.create({
      data: { ...data, timezone: settings.timezone, service: service.title },
      select: { id: true },
    });
  });
  return saved();
}
