import Link from "next/link";
import {
  ArrowRight,
  ClipboardCheck,
  Code2,
  Layers,
  ShieldCheck,
} from "lucide-react";
import { primary, secondary } from "@/components/ui/styles";
import { site } from "@/features/settings/server/site.queries";
import { Visual } from "./earth-ai-visual";

const pillars = [
  [Code2, "Build", "Scalable architecture"],
  [ClipboardCheck, "Test", "Automated & manual QA"],
  [ShieldCheck, "Secure", "Security by design"],
] as const;

export async function Hero() {
  const { content: c } = await site();
  const [first, ...rest] = c.headline.split("\n");
  return (
    <section className="relative flex min-h-[calc(100svh-4.25rem)] flex-col justify-between pt-7 pb-6 sm:pt-10 lg:block lg:min-h-0 lg:pt-12 lg:pb-0">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-10 -left-16 h-64 w-64 rounded-full bg-brand/10 blur-3xl"
      />
      <div className="grid items-center gap-4 lg:grid-cols-[minmax(0,53fr)_minmax(0,47fr)]">
        <div className="relative z-10">
          <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-brand/25 bg-brand/8 px-3 py-1 text-[10px] sm:text-xs font-semibold tracking-[.14em] uppercase text-brand">
            <span
              aria-hidden="true"
              className="size-1.5 shrink-0 rounded-full bg-brand"
            />
            <span>{c.eyebrow}</span>
          </div>
          <h1 className="my-4 sm:my-5 text-[clamp(1.9rem,8.8vw,4rem)] lg:text-[clamp(2.2rem,4.45vw,4rem)] leading-[1.07] tracking-[-.045em]">
            {first}
            <span className="block text-signal dark:text-brand">
              {rest.join(" ")}
            </span>
          </h1>
          <p className="max-w-[33rem] text-sm sm:text-lg leading-relaxed">
            {c.description}
          </p>
          <div className="mt-6 sm:mt-8 flex flex-wrap gap-2.5 sm:gap-3.5">
            <Link
              prefetch={false}
              className={primary + " max-sm:px-4 max-sm:text-xs"}
              href="/services"
            >
              <Code2 size={17} aria-hidden="true" />
              {c.servicesLabel}
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
            <Link
              prefetch={false}
              className={secondary + " bg-panel/60 max-sm:px-4 max-sm:text-xs"}
              href="/projects"
            >
              <Layers size={16} className="text-brand" aria-hidden="true" />
              {c.projectsLabel}
            </Link>
          </div>
        </div>
        <Visual />
      </div>

      <div className="mt-2 grid grid-cols-3 divide-x divide-brand/15 rounded-2xl border border-brand/20 bg-panel py-3.5 shadow-md shadow-sky-950/6 dark:bg-panel/85 dark:shadow-none sm:mt-6 sm:py-4">
        {pillars.map(([Icon, title, sub]) => (
          <div
            key={title}
            className="flex flex-col items-center px-2 text-center sm:flex-row sm:justify-center sm:gap-3 sm:px-5 sm:text-left"
          >
            <div className="mb-1.5 grid size-8 shrink-0 place-content-center rounded-lg border border-brand/25 bg-brand/10 text-brand sm:mb-0 sm:size-10 sm:rounded-xl">
              <Icon size={16} aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-bold">{title}</div>
              <div className="mt-0.5 text-[10px] sm:text-xs text-muted leading-tight">
                {sub}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}