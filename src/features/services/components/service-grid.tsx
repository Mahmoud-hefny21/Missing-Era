import {
  CodeXml,
  ClipboardCheck,
  ShieldCheck,
  BrainCircuit,
  Blocks,
  ArrowRight,
  ChevronRight,
  Check,
} from "lucide-react";
import Link from "next/link";
import { panel } from "@/components/ui/styles";
import { activeServices } from "../server/service.queries";

import { iconKeys } from "../options";
const icons = {
  Code: CodeXml,
  Testing: ClipboardCheck,
  Shield: ShieldCheck,
  AI: BrainCircuit,
  Systems: Blocks,
} satisfies Record<(typeof iconKeys)[number], typeof Blocks>;

function presentation(key: string) {
  const icon = iconKeys.find((k) => k === key) ?? "Systems";
  return { Icon: icons[icon], purple: icon === "AI" || icon === "Testing" };
}

export async function ServiceGrid({ preview = false }: { preview?: boolean }) {
  const rows = await activeServices();
  if (!rows.length) return <p>Contact us to discuss your requirements.</p>;

  if (preview) {
    return (
      <div className="grid gap-2.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-5">
        {rows.map((s) => {
          const { Icon, purple } = presentation(s.iconKey);
          return (
            <Link
              prefetch={false}
              key={s.id}
              href={"/services#" + s.slug}
              className={
                "group flex items-center gap-3.5 rounded-2xl border bg-panel px-4 py-3.5 shadow-md shadow-sky-950/5 transition duration-300 hover:-translate-y-0.5 dark:bg-panel/85 dark:shadow-none sm:flex-col sm:items-start sm:p-5 " +
                (purple
                  ? "bg-linear-to-br from-violet/8 via-panel to-panel border-violet/25 hover:border-violet/60 hover:text-violet dark:from-violet/10 dark:via-panel/90 dark:to-panel/85"
                  : "border-brand/20 hover:border-brand/55 hover:text-brand")
              }
            >
              <div
                className={
                  "grid size-11 shrink-0 place-content-center rounded-xl border transition-transform duration-300 group-hover:scale-105 " +
                  (purple
                    ? "border-violet/30 bg-violet/10 text-violet"
                    : "border-brand/30 bg-brand/10 text-brand")
                }
              >
                <Icon size={22} aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1 sm:w-full">
                <h3 className="text-[15px] sm:text-lg font-bold text-(--foreground)">
                  {s.title.replace("Quality Assurance", "QA")}
                </h3>
                <p className="mt-0.5 sm:mt-1.5 text-xs sm:text-sm leading-relaxed">
                  {s.shortDescription}
                </p>
              </div>
              <span
                className={
                  "grid size-8 shrink-0 place-content-center rounded-full border transition-transform duration-200 group-hover:translate-x-0.5 sm:mt-auto sm:inline-flex sm:size-auto sm:gap-1.5 sm:border-0 sm:bg-transparent sm:pt-2 sm:text-xs sm:font-semibold " +
                  (purple
                    ? "border-violet/30 bg-violet/10 text-violet"
                    : "border-brand/25 bg-brand/10 text-brand")
                }
              >
                <span className="hidden sm:inline">Learn More</span>
                <ChevronRight
                  size={15}
                  aria-hidden="true"
                  className="sm:hidden"
                />
                <ArrowRight
                  size={14}
                  aria-hidden="true"
                  className="hidden sm:inline"
                />
              </span>
            </Link>
          );
        })}
      </div>
    );
  }

  return (
    <div className="grid gap-5 md:grid-cols-2">
      {rows.map((s) => {
        const { Icon, purple } = presentation(s.iconKey);
        return (
          <article
            id={s.slug}
            key={s.id}
            className={
              panel +
              " flex flex-col gap-4 transition duration-300 hover:-translate-y-1 hover:border-brand/60 " +
              (purple
                ? "bg-linear-to-br from-violet/10 to-transparent border-violet/25"
                : "border-brand/20")
            }
          >
            <div
              className={
                "size-12 shrink-0 grid place-content-center rounded-xl border " +
                (purple
                  ? "text-violet bg-violet/10 border-violet/30"
                  : "text-brand bg-brand/10 border-brand/30")
              }
            >
              <Icon size={25} aria-hidden="true" />
            </div>
            <div className="flex flex-col flex-1 gap-3">
              <h3 className="text-2xl">{s.title}</h3>
              <p>{s.description}</p>
              <ul className="mb-4 space-y-2">
                {s.deliverables.map((d, i) => (
                  <li key={i} className="flex gap-2 text-sm text-copy">
                    <Check className="text-brand shrink-0" size={18} />
                    {d}
                  </li>
                ))}
              </ul>
              <Link
                prefetch={false}
                className="inline-flex gap-2 items-center text-brand font-semibold text-sm mt-auto pt-2 hover:underline"
                href={"/contact?service=" + s.slug}
              >
                Discuss This Service
                <ArrowRight size={16} />
              </Link>
            </div>
          </article>
        );
      })}
    </div>
  );
}
