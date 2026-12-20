import { requireUser } from "@/features/auth/server/require-user";
import { headers } from "next/headers";
import { forbidden } from "next/navigation";
import { isArea } from "@/features/auth/server/permissions";
import { AdminShell } from "@/components/layout/admin-shell";
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const section = (await headers()).get("x-admin-section");
  if (!isArea(section)) forbidden();
  return <AdminShell actor={await requireUser(section)}>{children}</AdminShell>;
}
