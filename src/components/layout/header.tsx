"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { links } from "@/config/navigation";
import { Toggle } from "../providers/theme";
import { Logo } from "./logo";
import { MobileMenu } from "./menu";
import { primary, wrap } from "../ui/styles";
import {
  ArrowUpRight,
  ChevronRight,
  Code2,
  House,
  Layers,
  Mail,
  Users,
} from "lucide-react";

const navIcons: Record<string, typeof House> = {
  "/": House,
  "/about": Users,
  "/services": Code2,
  "/projects": Layers,
  "/contact": Mail,
};

export function Header({
  label,
  admin,
}: {
  label: string;
  admin: { desktop?: React.ReactNode; mobile?: React.ReactNode };
}) {
  const path = usePathname();
  const entries = Object.entries(links);
  return (
    <header className="sticky top-0 z-20 border-b bg-(--background-elevated)/90 shadow-xs shadow-sky-950/5 backdrop-blur-lg dark:bg-base/95 dark:shadow-none">
      <div className={wrap + " flex items-center justify-between py-3 gap-2"}>
        <Logo />
        <nav aria-label="Main" className="hidden lg:flex gap-7">
          {entries.map(([name, url]) => (
            <Link
              prefetch={false}
              key={url}
              aria-current={path === url ? "page" : undefined}
              className="py-3 text-sm font-medium aria-[current]:text-brand aria-[current]:underline underline-offset-8"
              href={url}
            >
              {name}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2 sm:gap-3">
          <Toggle />
          {admin.desktop}
          <div className="hidden lg:block">
            <Link prefetch={false} className={primary} href="/contact">
              {label}
              <ArrowUpRight size={16} />
            </Link>
          </div>
          <MobileMenu>
            <div className="flex flex-1 flex-col">
              <div className="px-2 pb-2.5 text-[11px] font-semibold tracking-[.16em] uppercase text-muted">
                Navigation
              </div>
              <nav aria-label="Mobile" className="flex flex-col gap-1.5">
                {entries.map(([name, url]) => {
                  const Icon = navIcons[url] || House;
                  return (
                    <Link
                      prefetch={false}
                      key={url}
                      aria-current={path === url ? "page" : undefined}
                      className="group relative flex items-center gap-3.5 overflow-hidden rounded-2xl border border-transparent px-3 py-2.5 text-[15px] font-medium text-copy hover:border-line hover:bg-soft/80 hover:text-brand aria-[current]:border-brand/30 aria-[current]:bg-linear-to-r aria-[current]:from-brand/14 aria-[current]:via-brand/6 aria-[current]:to-transparent aria-[current]:font-semibold aria-[current]:text-brand aria-[current]:before:absolute aria-[current]:before:top-2.5 aria-[current]:before:bottom-2.5 aria-[current]:before:left-0 aria-[current]:before:w-1 aria-[current]:before:rounded-r-full aria-[current]:before:bg-brand"
                      href={url}
                    >
                      <span
                        aria-hidden="true"
                        className="grid size-9 shrink-0 place-content-center rounded-xl border border-line bg-soft/75 text-muted transition-colors group-hover:border-brand/30 group-hover:bg-brand/10 group-hover:text-brand group-aria-[current]:border-brand/35 group-aria-[current]:bg-brand/15 group-aria-[current]:text-brand"
                      >
                        <Icon size={17} />
                      </span>
                      <span>{name}</span>
                      <ChevronRight
                        size={16}
                        aria-hidden="true"
                        className="ml-auto text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-brand group-aria-[current]:text-brand"
                      />
                    </Link>
                  );
                })}
              </nav>
              {admin.mobile}
              <div className="mt-auto pt-5">
                <div className="relative overflow-hidden rounded-2xl border border-brand/25 bg-linear-to-br from-white via-[#f3f9ff] to-[#e4f2ff] p-4 shadow-sm shadow-sky-950/5 dark:from-signal/12 dark:via-brand/6 dark:to-transparent dark:shadow-none">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-5 top-0 h-px bg-linear-to-r from-transparent via-brand/60 to-transparent"
                  />
                  <div className="text-[10px] font-semibold tracking-[.16em] uppercase text-brand">
                    Software Engineering • QA • AI
                  </div>
                  <div className="mt-1 text-sm font-semibold text-(--foreground)">
                    Have an Idea? Let&apos;s Build It.
                  </div>
                  <Link
                    prefetch={false}
                    className={primary + " mt-3.5 w-full"}
                    href="/contact"
                  >
                    {label}
                    <ArrowUpRight size={16} />
                  </Link>
                </div>
              </div>
            </div>
          </MobileMenu>
        </div>
      </div>
    </header>
  );
}
