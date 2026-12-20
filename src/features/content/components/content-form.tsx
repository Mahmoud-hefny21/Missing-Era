import { Field } from "@/components/ui/field";
import { Editor } from "@/components/ui/editor";

import type { content } from "@/config/defaults";
export function ContentForm({
  row,
  remove,
}: {
  remove: boolean;
  row: typeof content;
}) {
  return (
    <Editor
      key={JSON.stringify(row)}
      remove={remove}
      id="content"
      area="content"
    >
      <Field name="eyebrow" label="Eyebrow" value={row.eyebrow} required />
      <Field
        name="headline"
        label="Headline (second line highlighted)"
        type="textarea"
        value={row.headline}
        required
      />
      <Field
        name="description"
        label="Description"
        type="textarea"
        value={row.description}
        required
      />
      <Field
        name="servicesLabel"
        label="Services label"
        value={row.servicesLabel}
        required
      />
      <Field
        name="projectsLabel"
        label="Projects label"
        value={row.projectsLabel}
        required
      />
      <Field
        name="consultationLabel"
        label="Consultation label"
        value={row.consultationLabel}
        required
      />
      <Field
        name="introduction"
        label="Introduction"
        type="textarea"
        value={row.introduction}
        required
      />
      <Field
        name="mission"
        label="Mission"
        type="textarea"
        value={row.mission}
        required
      />
      <Field
        name="vision"
        label="Vision"
        type="textarea"
        value={row.vision}
        required
      />
      <Field name="footer" label="Footer" value={row.footer} required />
    </Editor>
  );
}
