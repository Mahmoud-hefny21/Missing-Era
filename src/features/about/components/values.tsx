import { Target, Eye, Gem } from "lucide-react";
import { site } from "@/features/settings/server/site.queries";

export async function Values() {
  const { content } = await site();
  const cards = [
    [Target, "01 • Purpose", "Our Mission", content.mission, false],
    [Eye, "02 • Direction", "Our Vision", content.vision, false],
    [
      Gem,
      "03 • Standards",
      "Our Values",
      "Clear communication, practical decisions and ownership through delivery. We plan for security and test quality from the start.",
      true,
    ],
  ] as const;

  return (
    <div className="grid gap-3.5 md:grid-cols-3 sm:gap-5">
      {cards.map(([Icon, tag, title, text, purple]) => (
        <article
          key={title}
          className={
            "relative overflow-hidden rounded-2xl border bg-panel p-4 sm:p-6 shadow-md shadow-sky-950/5 transition duration-300 hover:-translate-y-0.5 dark:bg-panel/90 dark:shadow-none " +
            (purple
              ? "bg-linear-to-br from-violet/8 via-panel to-panel border-violet/25 hover:border-violet/55 dark:from-violet/10 dark:via-panel/90 dark:to-panel/90"
              : "border-brand/20 hover:border-brand/55")
          }
        >
          <div
            aria-hidden="true"
            className={
              "pointer-events-none absolute inset-x-6 top-0 h-px bg-linear-to-r from-transparent to-transparent " +
              (purple ? "via-violet/50" : "via-brand/50")
            }
          />
          <div className="flex items-center gap-3.5 sm:flex-col sm:items-start sm:gap-4">
            <div
              className={
                "grid size-11 shrink-0 place-content-center rounded-xl border " +
                (purple
                  ? "border-violet/30 bg-violet/10 text-violet"
                  : "border-brand/30 bg-brand/10 text-brand")
              }
            >
              <Icon size={21} aria-hidden="true" />
            </div>
            <div>
              <div
                className={
                  "text-[10px] font-semibold tracking-[.15em] uppercase " +
                  (purple ? "text-violet" : "text-brand")
                }
              >
                {tag}
              </div>
              <h3 className="mt-0.5 text-lg sm:text-xl">{title}</h3>
            </div>
          </div>
          <p className="mt-3 text-xs sm:text-sm leading-relaxed">{text}</p>
        </article>
      ))}
    </div>
  );
}
