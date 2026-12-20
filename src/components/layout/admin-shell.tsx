"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard,
  Mail,
  Layers,
  Blocks,
  Users,
  BookOpen,
  Settings,
  Shield,
  History,
  LogOut,
} from "lucide-react";
import { modules, allows, isArea } from "@/features/auth/server/permissions";
import type { Actor } from "@/features/auth/server/mutation";
import { Toggle } from "../providers/theme";
import { MobileMenu } from "./menu";
import { Logo } from "./logo";
import { kicker } from "../ui/styles";
const icons = {
  overview: LayoutDashboard,
  inquiries: Mail,
  projects: Layers,
  services: Blocks,
  founders: Users,
  content: BookOpen,
  settings: Settings,
  users: Shield,
  activity: History,
};
export function AdminShell({
  actor,
  children,
}: {
  actor: Actor;
  children: React.ReactNode;
}) {
  useEffect(() => {
    let next = 0;
    function renew() {
      if (Date.now() < next || document.hidden) return;
      next = Date.now() + 300000;
      // getSession() returns null on network errors too, which signed people out when the app
      // reopened or a deploy was rolling out. Only a real "no session" answer goes to login.
      void fetch("/api/auth/session", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : undefined))
        .then((session) => {
          if (session === null || (session && !session.user))
            window.location.replace("/admin/login");
        })
        .catch(() => {});
    }
    renew();
    const events = ["pointerdown", "keydown", "focus", "scroll"];
    events.forEach((event) => window.addEventListener(event, renew));
    return () =>
      events.forEach((event) => window.removeEventListener(event, renew));
  }, []);
  const section = usePathname().split("/")[2];
  const area = isArea(section) ? section : "overview";
  const nav = (
    <nav className="grid gap-1">
      {Object.keys(modules)
        .filter(isArea)
        .filter((k) => allows(actor.role, k))
        .map((k) => {
          const Icon = icons[k];
          return (
            <Link
              prefetch={false}
              key={k}
              href={k === "overview" ? "/admin" : "/admin/" + k}
              aria-current={area === k ? "page" : undefined}
              className="flex gap-4 items-center rounded-xl px-4 py-3 text-copy aria-[current]:bg-signal/15 aria-[current]:text-brand"
            >
              <Icon size={17} />
              {modules[k]}
            </Link>
          );
        })}
    </nav>
  );
  return (
    <div className="lg:grid lg:grid-cols-[245px_minmax(0,1fr)] min-h-screen">
      <aside className="hidden lg:block p-5 border-r">
        <Logo />
        <div className="mt-6">{nav}</div>
      </aside>
      <main id="main" className="min-w-0 p-5 xl:p-10">
        <header className="flex gap-3 items-center flex-wrap mb-9">
          <MobileMenu>{nav}</MobileMenu>
          <div className="mr-auto">
            <div className={kicker}>Administration</div>
            <h1 className="text-3xl mt-1">{modules[area]}</h1>
          </div>
          <Toggle />
          <span className="text-sm">{actor.name}</span>
          <button
            className="p-3 hover:text-brand"
            aria-label="Sign out"
            onClick={() => signOut({ redirectTo: "/admin/login" })}
          >
            <LogOut size={18} />
          </button>
        </header>
        {children}
      </main>
    </div>
  );
}
