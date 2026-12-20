import { CreateInquiry } from "@/features/inquiries/components/create";
import { requireUser } from "@/features/auth/server/require-user";
import { list } from "@/features/inquiries/server/inquiry.queries-admin";
import { Collection } from "@/components/ui/collection";
import { InquiryDetails } from "@/features/inquiries/components/inquiry";
import { type Filters, initial, pageOf } from "@/lib/shared/page";
import { statuses } from "@/features/inquiries/schemas/inquiry.schema";
async function load(input: Filters) {
  "use server";
  const actor = await requireUser("inquiries");
  const { rows, groups, history } = await list(input);
  return {
    groups,
    ...pageOf(rows, (r) => ({
      id: r.id,
      title: r.fullName,
      detail: [
        r.email,
        r.company,
        r.service,
        r.createdAt.toISOString().slice(0, 10),
      ]
        .filter(Boolean)
        .join(" · "),
      status: r.status,
      body: (
        <InquiryDetails
          remove={actor.role === "SUPER_ADMIN"}
          row={r}
          events={history.get(r.id) ?? []}
        />
      ),
    })),
  };
}
export default async function Page() {
  return (
    <Collection
      label="inquiry"
      create={
        (await requireUser("inquiries")).role === "SUPER_ADMIN" ? (
          <CreateInquiry />
        ) : undefined
      }
      statuses={statuses}
      first={await load(initial)}
      load={load}
    />
  );
}
