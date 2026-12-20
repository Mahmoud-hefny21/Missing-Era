import { visibleFounders } from "../server/founder.queries";
import { CloudImage } from "@/components/ui/cloud-image";
import { panel, badge, grid } from "@/components/ui/styles";
import { Heading } from "@/components/ui/heading";
export async function FounderGrid() {
  const rows = await visibleFounders();
  return rows.length ? (
    <section className="mt-16">
      <Heading>Meet Our Founders</Heading>
      <div className={grid}>
        {rows.map((f) => (
          <article key={f.id} className={panel + " flex flex-col gap-4"}>
            <div className="grid place-content-center rounded-xl py-7 bg-radial from-brand/15 to-transparent">
              {f.photoUrl ? (
                <CloudImage
                  sizes="112px"
                  alt={f.name}
                  width={120}
                  height={120}
                  className="rounded-full size-28 object-cover"
                  src={f.photoUrl}
                />
              ) : (
                <span className="grid place-content-center size-24 border border-brand/50 rounded-full text-3xl text-brand font-bold bg-base">
                  {f.name
                    .split(" ")
                    .filter(Boolean)
                    .map((n) => n[0])
                    .slice(0, 2)
                    .join("")}
                </span>
              )}
            </div>
            <h3 className="text-2xl">{f.name}</h3>
            <strong className="text-brand text-sm">{f.title}</strong>
            {f.bio && <p>{f.bio}</p>}
            <div className="flex flex-wrap gap-2">
              {f.focusAreas.map((t, i) => (
                <span key={i} className={badge}>
                  {t}
                </span>
              ))}
            </div>
            <div className="mt-auto flex gap-4 text-brand">
              {Object.entries({
                LinkedIn: f.linkedinUrl,
                GitHub: f.githubUrl,
              }).map(
                ([k, v]) =>
                  v && (
                    <a
                      key={k}
                      href={v}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {k} ↗
                    </a>
                  ),
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  ) : null;
}
