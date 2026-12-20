import { iconKeys } from "../options";
import { Field } from "@/components/ui/field";
import { Editor } from "@/components/ui/editor";

import type { Service } from "@prisma/client";
export function ServiceForm({
  row,
}: {
  row?: Omit<Service, "createdAt" | "updatedAt">;
}) {
  return (
    <Editor area="services" id={row?.id} remove>
      <Field name="title" label="Title" value={row?.title} required />
      <Field name="slug" label="Slug" value={row?.slug} required />
      <Field
        name="shortDescription"
        label="Short description"
        type="textarea"
        value={row?.shortDescription}
        required
      />
      <Field
        name="description"
        label="Description"
        type="textarea"
        value={row?.description}
        required
      />
      <Field
        name="deliverables"
        label="Deliverables"
        type="textarea"
        value={row?.deliverables}
        required
        hint="One item per line"
      />
      <Field
        name="iconKey"
        label="Icon key"
        value={row?.iconKey}
        required
        options={iconKeys}
      />
      <Field
        name="sortOrder"
        label="Sort order"
        type="number"
        value={row?.sortOrder ?? 0}
        required
      />
      <Field
        name="isActive"
        label="Is active"
        type="checkbox"
        value={row?.isActive}
      />
    </Editor>
  );
}
