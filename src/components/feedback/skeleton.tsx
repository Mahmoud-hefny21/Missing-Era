export function Skeleton({
  count = 3,
  rows = false,
}: {
  count?: number;
  rows?: boolean;
}) {
  return (
    <div aria-busy="true" className="py-8">
      <span className="sr-only" role="status">
        Loading content
      </span>
      <div
        aria-hidden
        className={
          rows ? "space-y-3" : "grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        }
      >
        {Array.from({ length: count }, (_, i) => (
          <div
            key={i}
            className={
              "rounded-2xl bg-soft motion-safe:animate-pulse " +
              (rows ? "h-16" : "h-64")
            }
          />
        ))}
      </div>
    </div>
  );
}

export function PageSkeleton({
  count,
  rows,
}: {
  count?: number;
  rows?: boolean;
}) {
  return (
    <div className="py-8">
      <div className="h-9 w-1/3 bg-soft rounded-xl" />
      <Skeleton count={count} rows={rows} />
    </div>
  );
}
