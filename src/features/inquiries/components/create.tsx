import { Field } from "@/components/ui/field";
import { Editor } from "@/components/ui/editor";
import { activeServices } from "@/features/services/server/service.queries";
export async function CreateInquiry() {
  const services = await activeServices();
  return (
    <Editor area="inquiries">
      <Field name="fullName" label="Full name" required />
      <Field name="email" label="Contact email" type="email" required />
      <Field
        name="service"
        label="Service"
        options={Object.fromEntries(services.map((s) => [s.slug, s.title]))}
        required
      />
      <Field
        name="projectDescription"
        label="Project description"
        type="textarea"
        required
        wide
      />
      <Field
        name="consent"
        label="The customer gave permission for email contact about this inquiry. No email will be sent on creation."
        type="checkbox"
        required
        wide
      />
    </Editor>
  );
}
