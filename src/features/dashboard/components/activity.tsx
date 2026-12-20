import { activity } from "../server/dashboard.queries";
import { panel } from "@/components/ui/styles";
import Link from "next/link";
export async function Activity({
  page = 0,
  account,
}: {
  page?: number;
  account?: string;
}) {
  const size = page ? 30 : 6;
  const rows = await activity(size + 1, Math.max(0, page - 1) * size, account);
  const suffix = account ? "&account=" + encodeURIComponent(account) : "";
  return (
    <section className={panel + " mt-6"}>
      <h2 className="text-xl mb-4">Recent activity</h2>
      {!rows.length && <p>No activity yet.</p>}
      {rows.slice(0, size).map((r) => (
        <div key={r.id} className="py-3 border-t text-sm flex flex-wrap gap-3">
          <span className="text-brand">{r.entityType}</span>
          <span>{r.action}</span>
          <time className="ml-auto text-muted">
            {r.createdAt.toISOString().slice(0, 16).replace("T", " ")} UTC
          </time>
          {!!page && (
            <span className="basis-full text-muted">
              Actor {r.userId || "public / system"} · Record {r.entityId || "—"}
            </span>
          )}
        </div>
      ))}
      <div className="flex gap-5 text-brand">
        {page > 1 && (
          <Link
            prefetch={false}
            href={"/admin/activity?page=" + (page - 1) + suffix}
          >
            Previous
          </Link>
        )}
        {rows.length > size && (
          <Link
            prefetch={false}
            href={"/admin/activity?page=" + (page + 1) + suffix}
          >
            {page ? "Next" : "View all"}
          </Link>
        )}
      </div>
    </section>
  );
}
