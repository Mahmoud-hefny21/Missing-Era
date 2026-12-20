import "server-only";
import Link from "next/link";
import { LayoutDashboard } from "lucide-react";
import { current } from "@/features/auth/server/require-user";
import { allows } from "@/features/auth/server/permissions";

// Rendered on the server only for signed-in staff, so visitors never receive this link in HTML or JS.
export async function adminLinks() {
  const actor = await current();
  if (!actor || !allows(actor.role, "overview")) return {};
  return {
    desktop: (
      <Link
        prefetch={false}
        href="/admin"
        className="hidden lg:inline-flex h-11 items-center gap-2 rounded-full border border-brand/30 bg-brand/10 px-4 text-sm font-semibold text-brand hover:bg-brand/15"
      >
        <LayoutDashboard size={16} aria-hidden="true" />
        Admin
      </Link>
    ),
    mobile: (
      <Link
        prefetch={false}
        href="/admin"
        className="mt-3 flex items-center gap-3.5 rounded-2xl border border-brand/30 bg-brand/10 px-3 py-2.5 text-[15px] font-semibold text-brand hover:bg-brand/15"
      >
        <span
          aria-hidden="true"
          className="grid size-9 shrink-0 place-content-center rounded-xl border border-brand/35 bg-brand/15"
        >
          <LayoutDashboard size={17} />
        </span>
        Admin dashboard
      </Link>
    ),
  };
}
