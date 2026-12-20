import { site } from "@/features/settings/server/site.queries";
import { SettingsForm } from "@/features/settings/components/settings-form";
import { requireUser } from "@/features/auth/server/require-user";
import { panel } from "@/components/ui/styles";
export default async function Page() {
  await requireUser("settings");
  return (
    <section className={panel}>
      <SettingsForm row={(await site()).settings} />
    </section>
  );
}
