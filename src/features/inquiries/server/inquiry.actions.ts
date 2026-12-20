import { createInquiry } from "./create";
import "server-only";
import { change, saved, type Change } from "@/features/auth/server/mutation";
import { inquirySchema } from "../schemas/inquiry.schema";
import { invalid, problem } from "@/lib/server/security/boundary";
import { meeting } from "@/lib/shared/meeting";
import { send } from "@/lib/server/email/send";
import { db } from "@/lib/server/db/prisma";
export async function mutate(input: Change) {
  const { id, form, actor } = input;
  if (!id || input.remove) {
    if (actor.role !== "SUPER_ADMIN") return problem("Access denied", 403);
    if (!id) return createInquiry(input);
    await change(input, "Inquiry deleted", (tx) =>
      tx.inquiry.update({
        where: { id, status: { not: "Deleted" } },
        data: { status: "Deleted" },
        select: { id: true },
      }),
    );
    return saved();
  }
  const parsed = inquirySchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return invalid(parsed.error);
  const {
    status,
    confirmedMeetingAt: value,
    adminNotes,
    operation,
  } = parsed.data;
  const { timezone, updatedAt } = await db.inquiry.findUniqueOrThrow({
    select: { timezone: true, updatedAt: true },
    where: { id, status: { not: "Deleted" } },
  });
  const confirmedMeetingAt = value ? meeting(value, timezone) : null;
  if ((value || status === "Meeting Confirmed") && !confirmedMeetingAt)
    return problem("Enter a valid confirmed time.");
  if (
    operation === "meeting" &&
    (status !== "Meeting Confirmed" ||
      !confirmedMeetingAt ||
      confirmedMeetingAt <= new Date())
  )
    return problem(
      "Set Meeting Confirmed and choose a future time before sending.",
    );
  const row = await change(input, status, (tx) =>
    tx.inquiry.update({
      where: { id, updatedAt },
      data: { adminNotes, status, confirmedMeetingAt },
      select: {
        id: true,
        email: true,
        timezone: true,
        confirmedMeetingAt: true,
      },
    }),
  );
  if (operation === "save") return saved();

  return saved(
    (await send(row, operation, actor.id))
      ? "Saved. Email accepted by Resend."
      : "Saved. Email failed. Check delivery settings and retry.",
  );
}
