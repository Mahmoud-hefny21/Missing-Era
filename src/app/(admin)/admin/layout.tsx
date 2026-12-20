import { current, requireUser } from "@/features/auth/server/require-user";
import { headers } from "next/headers";
import { forbidden, redirect } from "next/navigation";
import { isArea } from "@/features/auth/server/permissions";
import { AdminShell } from "@/components/layout/admin-shell";
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const section = (await headers()).get("x-admin-section");
  if (!isArea(section)) forbidden();
  // Signed-out visitors go to login, since the public 401 page no longer links to it.
  if (!(await current())) redirect("/admin/login");
  return <AdminShell actor={await requireUser(section)}>{children}</AdminShell>;
}
