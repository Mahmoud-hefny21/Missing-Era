"use client";
import { useRef, useState, useEffect } from "react";
import { initial, type Filters } from "@/lib/shared/page";
import { RefreshList } from "./refresh-list";
import { panel, badge, primary, secondary } from "./styles";
type Item = {
  id: string;
  title: string;
  detail: string;
  status: string;
  body: React.ReactNode;
};
type Result = { items: Item[]; more: boolean; groups?: string[] };
type Props = {
  label: string;
  create?: React.ReactNode;
  statuses: readonly string[];
  first: Result;
  load: (input: Filters) => Promise<Result>;
};
export function Collection({ first, label, create, statuses, load }: Props) {
  const [view, setView] = useState(first),
    [filters, setFilters] = useState(initial);
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(false);
  const sequence = useRef(0),
    timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  function update(patch: Partial<Filters>, delay = 0) {
    const next = { ...filters, page: 0, ...patch };
    setFilters(next);
    clearTimeout(timer.current);
    const ticket = ++sequence.current;
    setBusy(true);
    setError(false);
    timer.current = setTimeout(async () => {
      try {
        const result = await load(next);
        if (ticket !== sequence.current) return;
        if (!result.items.length && next.page > 0) {
          update({ ...next, page: next.page - 1 });
          return;
        }
        setView(result);
      } catch {
        if (ticket === sequence.current) setError(true);
      } finally {
        if (ticket === sequence.current) setBusy(false);
      }
    }, delay);
  }
  return (
    <RefreshList.Provider value={() => update(filters)}>
      <div className="space-y-5">
        {create && (
          <details className={panel}>
            <summary className="text-brand font-semibold">
              + Add {label}
            </summary>
            {create}
          </details>
        )}
        <div className="flex flex-wrap items-end gap-3 text-sm">
          <label className="flex-1 min-w-40">
            Search
            <input
              type="search"
              value={filters.query}
              maxLength={254}
              onChange={(e) => update({ query: e.target.value }, 300)}
            />
          </label>
          <label className="max-w-full">
            Status
            <select
              value={filters.status}
              onChange={(e) => update({ status: e.target.value })}
            >
              <option value="">All statuses</option>
              {statuses.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          {!!view.groups?.length && (
            <label className="max-w-full">
              Service
              <select
                value={filters.group}
                onChange={(e) => update({ group: e.target.value })}
              >
                <option value="">All services</option>
                {view.groups.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
          )}
          <button
            className={secondary}
            aria-pressed={filters.reverse}
            onClick={() => update({ reverse: !filters.reverse })}
          >
            Reverse order
          </button>
        </div>
        {error && (
          <div role="alert">
            Could not load records.{" "}
            <button onClick={() => update(filters)}>Retry</button>
          </div>
        )}
        <div
          aria-busy={busy}
          className={panel + " divide-y aria-busy:opacity-70"}
        >
          {!view.items.length && (
            <p className="text-center py-12">No records to display.</p>
          )}
          {view.items.map((i) => (
            <details key={i.id} className="py-4">
              <summary className="flex items-center gap-3 flex-wrap">
                <span className="mr-auto flex-1 min-w-36">
                  <strong>{i.title}</strong>
                  <span className="block text-sm text-muted wrap-anywhere">
                    {i.detail}
                  </span>
                </span>
                <span className={badge}>{i.status}</span>
                <span className="text-brand text-sm">Review / edit</span>
              </summary>
              {i.body}
            </details>
          ))}
        </div>
        {(filters.page > 0 || view.more) && (
          <div className="flex gap-3">
            <button
              className={secondary}
              disabled={busy || !filters.page}
              onClick={() => update({ page: filters.page - 1 })}
            >
              Previous
            </button>
            <button
              className={primary}
              disabled={busy || !view.more}
              onClick={() => update({ page: filters.page + 1 })}
            >
              Next
            </button>
          </div>
        )}
      </div>
    </RefreshList.Provider>
  );
}
