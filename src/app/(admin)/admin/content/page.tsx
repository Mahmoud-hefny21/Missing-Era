import { site } from "@/features/settings/server/site.queries";
import { ContentForm } from "@/features/content/components/content-form";
import { requireUser } from "@/features/auth/server/require-user";
import { panel } from "@/components/ui/styles";
export default async function Page() {
  const actor = await requireUser("content");
  return (
    <section className={panel}>
      <ContentForm
        remove={actor.role === "SUPER_ADMIN"}
        row={(await site()).content}
      />
    </section>
  );
}
