import { list } from "@/features/founders/server/founder.queries-admin";
import { Collection } from "@/components/ui/collection";
import { FounderForm } from "@/features/founders/components/founder-form";
import { type Filters, initial, pageOf } from "@/lib/shared/page";

async function load(input: Filters) {
  "use server";
  const rows = await list(input);
  return pageOf(rows, (r) => ({
    id: r.id,
    title: r.name,
    detail: r.title,
    status: r.isVisible ? "Visible" : "Hidden",
    body: <FounderForm row={r} />,
  }));
}
export default async function Page() {
  return (
    <Collection
      label="founder"
      create={<FounderForm />}
      statuses={["Visible", "Hidden"]}
      first={await load(initial)}
      load={load}
    />
  );
}
