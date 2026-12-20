import type { Inquiry } from "@prisma/client";
import { Field } from "@/components/ui/field";
import { Editor } from "@/components/ui/editor";
import { secondary } from "@/components/ui/styles";
import { statuses } from "../schemas/inquiry.schema";
import { local } from "@/lib/shared/meeting";
export function InquiryDetails({
  row: r,
  remove,
  events,
}: {
  remove: boolean;
  row: Omit<Inquiry, "requestId" | "updatedAt" | "consentAt">;
  events: string[];
}) {
  return (
    <>
      <dl className="py-5 grid gap-3">
        {Object.entries({
          Received: local(r.createdAt, r.timezone),
          Phone: r.phone,
          Company: r.company,
          Service: r.service,
          Project: r.projectDescription,
          Budget: r.budgetRange,
          Timeline: r.timeline,
          "Contact via": r.preferredContactMethod,
          "Requested time":
            r.preferredMeetingAt && local(r.preferredMeetingAt, r.timezone),
          "Time zone": r.timezone,
          "Additional notes": r.notes,
          "Email activity": events.join(", "),
        }).map(
          ([label, v]) =>
            v && (
              <div key={label}>
                <dt className="text-brand text-sm">{label}</dt>
                <dd className="whitespace-pre-wrap">{v}</dd>
              </div>
            ),
        )}
      </dl>
      <Editor remove={remove} id={r.id} area="inquiries">
        <Field
          name="status"
          label="Status"
          options={statuses}
          value={r.status}
        />
        <Field
          type="datetime-local"
          name="confirmedMeetingAt"
          label={"Confirmed time (" + r.timezone + ")"}
          value={
            r.confirmedMeetingAt && local(r.confirmedMeetingAt, r.timezone)
          }
        />
        <Field
          name="adminNotes"
          type="textarea"
          label="Internal notes"
          value={r.adminNotes}
          wide
        />
        <div className="sm:col-span-2 flex flex-wrap gap-3">
          {Object.entries({
            meeting: "Save & send meeting update",
            receipt: "Retry receipt",
            notification: "Retry notification",
          }).map(([k, v]) => (
            <button key={k} name="operation" value={k} className={secondary}>
              {v}
            </button>
          ))}
        </div>
      </Editor>
    </>
  );
}
