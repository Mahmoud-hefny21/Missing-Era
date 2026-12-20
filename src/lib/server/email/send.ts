import "server-only";
import { email } from "@/lib/shared/validation";
import { Resend } from "resend";
import type { Inquiry } from "@prisma/client";
import { db } from "../db/prisma";
import { env } from "@/lib/env/server-env";
import { local } from "@/lib/shared/meeting";
export async function send(
  row: Pick<Inquiry, "id" | "email" | "timezone" | "confirmedMeetingAt">,
  kind: "notification" | "receipt" | "meeting",
  userId?: string,
) {
  const to =
    kind === "notification" ? env.CONTACT_NOTIFICATION_EMAIL : row.email;
  const [subject, text] =
    kind === "notification"
      ? [
          "New project inquiry",
          "Review the new request in your private dashboard at " +
            env.NEXT_PUBLIC_SITE_URL +
            "/admin/inquiries",
        ]
      : kind === "receipt"
        ? [
            "We received your MISSING ERA inquiry",
            "Thank you for reaching out. Our team will review your details and contact you to confirm the next step.",
          ]
        : [
            "MISSING ERA consultation update",
            "Your consultation is confirmed for " +
              local(row.confirmedMeetingAt!, row.timezone).replace("T", " ") +
              " (" +
              row.timezone +
              "). Please reply if you need another time.",
          ];
  let providerId: string | undefined;
  try {
    if (
      env.RESEND_API_KEY &&
      env.EMAIL_FROM &&
      to &&
      email.safeParse(to).success
    ) {
      const result = await new Resend(env.RESEND_API_KEY).emails.send(
        {
          from: env.EMAIL_FROM,
          to,
          subject,
          text,
          html:
            '<main style="background:#06111F;color:white;padding:32px"><strong style="color:#24D8F2">MISSING ERA</strong><p>' +
            text
              .replaceAll("&", "&amp;")
              .replaceAll("<", "&lt;")
              .replaceAll(">", "&gt;") +
            "</p></main>",
        },
        {
          idempotencyKey:
            kind +
            "-" +
            row.id +
            (kind === "meeting" ? "-" + row.confirmedMeetingAt!.getTime() : ""),
        },
      );
      providerId = result.data?.id;
    }
  } catch {
    console.warn("Email provider unavailable");
  }
  await db.activityLog.create({
    data: {
      action: kind + (providerId ? " accepted" : " failed"),
      userId,
      entityType: "email",
      entityId: row.id,
      metadata: providerId ? { providerId } : {},
    },
  });
  return Boolean(providerId);
}
