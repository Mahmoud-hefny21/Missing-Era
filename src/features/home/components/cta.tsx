import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { primary } from "@/components/ui/styles";
import { site } from "@/features/settings/server/site.queries";

export async function Cta() {
  return (
    <section className="relative mt-14 sm:mt-20 overflow-hidden rounded-3xl border border-brand/30 bg-linear-to-br from-white via-[#f3f9ff] to-[#e4f2ff] p-6 sm:p-10 shadow-lg shadow-sky-950/8 dark:from-signal/12 dark:via-panel/95 dark:to-brand/10 dark:shadow-sky-500/5">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-10 top-0 h-px bg-linear-to-r from-transparent via-brand/70 to-transparent"
      />
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="max-w-xl">
          <div className="mb-2 flex items-center gap-2 text-[11px] font-semibold tracking-[.16em] uppercase text-brand">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-brand"
            />
            <span>Ready to Build?</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl">
            Have an Idea?{" "}
            <span className="text-signal dark:text-brand">
              Let&apos;s Build It.
            </span>
          </h2>
          <p className="mt-2 text-xs sm:text-sm lg:text-[15px] leading-relaxed">
            Tell us what you want to create. We’ll review your requirements and
            get back to you.
          </p>
        </div>
        <Link
          prefetch={false}
          className={primary + " shrink-0 max-sm:w-full"}
          href="/contact"
        >
          {(await site()).content.consultationLabel}
          <ArrowUpRight size={17} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
