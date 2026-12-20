import { Field } from "@/components/ui/field";
import { Editor } from "@/components/ui/editor";
import { Upload } from "@/components/ui/upload";
import type { Founder } from "@prisma/client";
export function FounderForm({
  row,
}: {
  row?: Omit<Founder, "createdAt" | "updatedAt" | "cloudinaryPublicId">;
}) {
  return (
    <Editor area="founders" id={row?.id} remove>
      <Field name="name" label="Name" value={row?.name} required />
      <Field name="title" label="Title" value={row?.title} required />
      <Field name="bio" label="Bio" type="textarea" value={row?.bio} />
      <Field
        name="focusAreas"
        label="Focus areas"
        type="textarea"
        value={row?.focusAreas}
        required
        hint="One item per line"
      />
      <Field name="linkedinUrl" label="Linkedin url" value={row?.linkedinUrl} />
      <Field name="githubUrl" label="Github url" value={row?.githubUrl} />
      <Field
        name="sortOrder"
        label="Sort order"
        type="number"
        value={row?.sortOrder ?? 0}
        required
      />
      <Field
        name="isVisible"
        label="Is visible"
        type="checkbox"
        value={row?.isVisible}
      />
      <Upload src={row?.photoUrl} />
      {row?.linkedinUrl && (
        <a
          className="text-brand"
          href={row.linkedinUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          LinkedIn ↗
        </a>
      )}
    </Editor>
  );
}
