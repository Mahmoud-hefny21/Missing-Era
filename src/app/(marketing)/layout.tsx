import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { adminLinks } from "@/components/layout/admin-link";
import { wrap } from "@/components/ui/styles";
import { site } from "@/features/settings/server/site.queries";
export default async function Marketing({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Header
        label={(await site()).content.consultationLabel}
        admin={await adminLinks()}
      />
      <main id="main" className={wrap + " min-h-[65vh]"}>
        {children}
      </main>
      <Footer />
    </>
  );
}
