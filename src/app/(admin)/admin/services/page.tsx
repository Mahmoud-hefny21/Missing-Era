import { list } from "@/features/services/server/service.queries-admin";
import { Collection } from "@/components/ui/collection";
import { ServiceForm } from "@/features/services/components/service-form";
import { type Filters, initial, pageOf } from "@/lib/shared/page";

async function load(input: Filters) {
  "use server";
  const rows = await list(input);
  return pageOf(rows, (r) => ({
    id: r.id,
    title: r.title,
    detail: r.shortDescription,
    status: r.isActive ? "Active" : "Disabled",
    body: <ServiceForm row={r} />,
  }));
}
export default async function Page() {
  return (
    <Collection
      label="service"
      create={<ServiceForm />}
      statuses={["Active", "Disabled"]}
      first={await load(initial)}
      load={load}
    />
  );
}
