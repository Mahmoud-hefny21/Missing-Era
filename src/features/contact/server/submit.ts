import "server-only";
import { contactSchema } from "../schemas/contact.schema";
import { recordInquiry } from "@/features/inquiries/server/inquiry.repository";
import { site } from "@/features/settings/server/site.queries";
import { db } from "@/lib/server/db/prisma";
import { send } from "@/lib/server/email/send";
import { problem, invalid } from "@/lib/server/security/boundary";
import { futureMeeting } from "@/lib/shared/meeting";
export async function submit(input: unknown) {
  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const { date, time, website, consent, ...data } = parsed.data;
  if (website || !consent) return problem("Invalid submission.");
  const [
    {
      settings: { timezone },
    },
    service,
  ] = await Promise.all([
    site(),
    db.service.findFirst({
      where: { slug: data.service, isActive: true },
      select: { title: true },
    }),
  ]);
  if (!service)
    return problem("Choose an available service.", 422, {
      service: "Choose an available service.",
    });
  const preferredMeetingAt = date ? futureMeeting(date, time, timezone) : null;
  if (date && !preferredMeetingAt)
    return problem("Select a valid future meeting time.", 422, {
      date: "Choose a future date and time.",
    });
  const row = await recordInquiry({
    ...data,
    service: service.title,
    timezone,
    preferredMeetingAt,
  }).catch((error) => {
    if (error.code === "P2002") return null;
    throw error;
  });
  if (row)
    await Promise.allSettled([send(row, "notification"), send(row, "receipt")]);
  return Response.json({ ok: true }, { status: 201 });
}
