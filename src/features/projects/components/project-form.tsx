import { Field } from "@/components/ui/field";
import { Editor } from "@/components/ui/editor";
import { Upload } from "@/components/ui/upload";
import type { Project } from "@prisma/client";
export function ProjectForm({
  row,
}: {
  row?: Omit<Project, "createdAt" | "updatedAt" | "cloudinaryPublicId">;
}) {
  return (
    <Editor area="projects" id={row?.id} remove>
      <Field name="title" label="Title" value={row?.title} required />
      <Field name="slug" label="Slug (generated if blank)" value={row?.slug} />
      <Field
        name="shortDescription"
        label="Short description"
        type="textarea"
        value={row?.shortDescription}
        required
      />
      <Field name="category" label="Category" value={row?.category} required />
      <Field
        name="technologies"
        label="Technologies"
        type="textarea"
        value={row?.technologies}
        required
        hint="One item per line"
      />
      <Field name="liveUrl" label="Live HTTPS URL" value={row?.liveUrl} />
      <Field
        name="isFeatured"
        label="Is featured"
        type="checkbox"
        value={row?.isFeatured}
      />
      <Field
        name="isPublished"
        label="Approved for public release"
        type="checkbox"
        value={row?.isPublished}
      />
      <Field
        name="sortOrder"
        label="Sort order"
        type="number"
        value={row?.sortOrder ?? 0}
        required
      />
      <Upload src={row?.coverImageUrl} />
    </Editor>
  );
}
