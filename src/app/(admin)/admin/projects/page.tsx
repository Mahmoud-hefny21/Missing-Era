import { list } from "@/features/projects/server/project.queries-admin";
import { Collection } from "@/components/ui/collection";
import { ProjectForm } from "@/features/projects/components/project-form";
import { type Filters, initial, pageOf } from "@/lib/shared/page";

async function load(input: Filters) {
  "use server";
  const rows = await list(input);
  return pageOf(rows, (r) => ({
    id: r.id,
    title: r.title,
    detail: r.category,
    status: r.isPublished ? "Published" : "Draft",
    body: <ProjectForm row={r} />,
  }));
}
export default async function Page() {
  return (
    <Collection
      label="project"
      create={<ProjectForm />}
      statuses={["Published", "Draft"]}
      first={await load(initial)}
      load={load}
    />
  );
}
