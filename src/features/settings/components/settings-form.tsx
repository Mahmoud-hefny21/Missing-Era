import { Field } from "@/components/ui/field";
import { Editor } from "@/components/ui/editor";

import type { settings } from "@/config/defaults";
export function SettingsForm({ row }: { row: typeof settings }) {
  return (
    <Editor area="settings">
      <Field name="email" label="Email" type="email" value={row.email} />
      <Field name="phone" label="Phone" value={row.phone} />
      <Field name="whatsapp" label="Whatsapp" value={row.whatsapp} />
      <Field name="linkedin" label="Linkedin" value={row.linkedin} />
      <Field name="github" label="Github" value={row.github} />
      <Field name="instagram" label="Instagram" value={row.instagram} />
      <Field name="timezone" label="Timezone" value={row.timezone} required />
      <Field name="seoTitle" label="Seo title" value={row.seoTitle} required />
      <Field
        name="seoDescription"
        label="Seo description"
        type="textarea"
        value={row.seoDescription}
        required
      />
    </Editor>
  );
}
