import { overview } from "@/features/dashboard/server/dashboard.queries";
import { Activity } from "@/features/dashboard/components/activity";
import { panel, badge } from "@/components/ui/styles";
import Link from "next/link";
export default async function Overview() {
  const { metrics, inquiries, log } = await overview();
  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {Object.entries(metrics).map(
          ([label, v]) =>
            v !== null && (
              <div className={panel} key={label}>
                <p className="text-sm">{label}</p>
                <strong className="text-3xl">{v}</strong>
              </div>
            ),
        )}
      </div>
      {inquiries && (
        <section className={panel + " mt-6"}>
          <h2 className="text-xl mb-5">Recent inquiries</h2>
          {!inquiries.length && <p className="py-8">No inquiries yet.</p>}
          {inquiries.map((r) => (
            <div key={r.id} className="flex flex-wrap gap-4 py-4 border-t">
              {r.fullName} · {r.service}{" "}
              <span className={badge}>{r.status}</span>
            </div>
          ))}
          <Link prefetch={false} className="text-brand" href="/admin/inquiries">
            Open inquiries →
          </Link>
        </section>
      )}
      {log && <Activity />}
    </>
  );
}
