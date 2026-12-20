import { Search, Map, PenTool, Code2, Rocket } from "lucide-react";
import { Heading } from "@/components/ui/heading";

const steps = [
  ["Discover", "Understand the business need.", Search],
  ["Plan", "Set priorities and scope.", Map],
  ["Design", "Map the user experience.", PenTool],
  ["Develop & Test", "Build and verify each flow.", Code2],
  ["Deliver", "Launch and hand over.", Rocket],
] as const;

export function Process() {
  return (
    <section>
      <Heading eyebrow="How We Work">Our Process</Heading>
      <div className="relative">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-9 bottom-9 left-5 w-px bg-linear-to-b from-brand/65 via-signal/45 to-brand/65 sm:hidden"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-6 right-[10%] left-[10%] hidden h-px bg-linear-to-r from-brand/55 via-signal/55 to-brand/55 lg:block"
        />
        <ol className="grid gap-2.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-5">
          {steps.map(([title, copy, Icon], i) => (
            <li
              key={title}
              className="group relative flex items-center gap-3.5 lg:flex-col lg:items-stretch lg:gap-4"
            >
              <div className="relative z-10 grid size-10 shrink-0 place-content-center rounded-xl border border-brand/35 bg-(--background-elevated) text-brand shadow-sm shadow-sky-500/10 transition duration-300 group-hover:scale-105 group-hover:border-brand lg:mx-auto lg:size-12 lg:rounded-2xl">
                <Icon size={19} aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1 rounded-2xl border border-brand/20 bg-panel px-4 py-3 shadow-md shadow-sky-950/5 transition duration-300 group-hover:border-brand/50 dark:bg-panel/90 dark:shadow-none lg:flex lg:flex-col lg:items-center lg:p-5 lg:text-center lg:group-hover:-translate-y-0.5">
                <div className="flex w-full items-center justify-between gap-2 lg:flex-col">
                  <span className="order-2 rounded-full border border-brand/25 bg-brand/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-brand lg:order-1 lg:mb-1.5">
                    0{i + 1}
                  </span>
                  <h3 className="order-1 text-[16px] font-bold lg:order-2 lg:text-lg">
                    {title}
                  </h3>
                </div>
                <p className="mt-1 text-xs sm:text-sm leading-relaxed">
                  {copy}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
