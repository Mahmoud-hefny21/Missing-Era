import { published } from "../server/project.queries";
import { grid, panel, badge, secondary } from "@/components/ui/styles";
import { CloudImage } from "@/components/ui/cloud-image";
import Link from "next/link";
import { ArrowUpRight, Layers } from "lucide-react";
export async function ProjectGrid({
  featured = false,
  category,
}: {
  featured?: boolean;
  category?: string;
}) {
  const rows = await published(featured);
  const categories = [...new Set(rows.map((p) => p.category))];
  const filter = categories.find((c) => c === category);
  return (
    <>
      {!featured && categories.length > 0 && (
        <nav aria-label="Filter projects" className="mb-7 flex gap-2 flex-wrap">
          {[undefined, ...categories].map((c) => (
            <Link
              prefetch={false}
              key={c ?? ""}
              aria-current={filter === c ? "true" : undefined}
              href={
                c ? "/projects?category=" + encodeURIComponent(c) : "/projects"
              }
              className={
                secondary + " aria-[current]:bg-action aria-[current]:text-ink"
              }
            >
              {c || "All"}
            </Link>
          ))}
        </nav>
      )}
      {rows.length ? (
        <div className={grid}>
          {rows
            .filter((p) => !filter || filter === p.category)
            .map((p) => (
              <article
                className={
                  panel +
                  " flex flex-col gap-4 border-brand/20 bg-panel/90 transition duration-300 hover:-translate-y-1 hover:border-brand/55"
                }
                key={p.id}
              >
                <CloudImage
                  sizes="(min-width: 1280px) 336px, (min-width: 1024px) 28vw, (min-width: 768px) 43vw, 90vw"
                  className="aspect-video object-cover w-full rounded-xl border border-brand/15"
                  width={600}
                  height={338}
                  src={p.coverImageUrl}
                  alt={p.title + " preview"}
                />
                <span className="self-start rounded-full border border-brand/25 bg-brand/10 px-2.5 py-0.5 text-[11px] font-semibold tracking-[.12em] uppercase text-brand">
                  {p.category}
                </span>
                <h3 className="text-xl sm:text-2xl">{p.title}</h3>
                <p className="text-sm leading-relaxed">{p.shortDescription}</p>
                <div className="flex flex-wrap gap-1.5">
                  {p.technologies.map((tag, i) => (
                    <span key={i} className={badge}>
                      {tag}
                    </span>
                  ))}
                </div>
                <a
                  className={secondary + " mt-auto"}
                  href={p.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View Project <ArrowUpRight size={16} />
                </a>
              </article>
            ))}
        </div>
      ) : (
        <div className="flex flex-col gap-4 rounded-2xl border border-dashed border-brand/30 bg-linear-to-br from-panel/95 via-soft/60 to-panel/95 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-start gap-3.5 sm:items-center">
            <div className="grid size-11 shrink-0 place-content-center rounded-xl border border-brand/30 bg-brand/10 text-brand">
              <Layers size={20} aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-[16px] sm:text-lg font-bold">
                No {featured ? "featured " : ""}projects published yet
              </h3>
              <p className="mt-0.5 text-xs sm:text-sm leading-relaxed">
                Verified client launches and live production links appear here
                once published.
              </p>
            </div>
          </div>
          <Link
            prefetch={false}
            href="/contact"
            className={secondary + " shrink-0 max-sm:w-full max-sm:text-xs"}
          >
            Discuss your project →
          </Link>
        </div>
      )}
    </>
  );
}
