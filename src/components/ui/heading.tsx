import { kicker } from "./styles";

export function Heading({
  eyebrow,
  action,
  children,
}: {
  eyebrow?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        {eyebrow && (
          <div className="mb-1.5 flex items-center gap-2 text-[11px] font-semibold tracking-[.16em] uppercase text-brand">
            <span
              aria-hidden="true"
              className="h-0.5 w-5 rounded-full bg-brand"
            />
            <span>{eyebrow}</span>
          </div>
        )}
        <h2
          className={
            "text-2xl sm:text-3xl lg:text-4xl " +
            (eyebrow
              ? ""
              : "flex items-center gap-3 before:h-0.5 before:w-7 before:rounded-full before:bg-brand")
          }
        >
          {children}
        </h2>
      </div>
      {action}
    </div>
  );
}

export function Intro({
  label,
  title,
  accent,
  children,
}: {
  label: string;
  title: string;
  accent: string;
  children: React.ReactNode;
}) {
  return (
    <section className="py-14 sm:py-20 max-w-3xl mx-auto text-center">
      <div className={kicker}>{label}</div>
      <h1 className="my-5 text-4xl sm:text-[54px]">
        {title} <span className="text-signal">{accent}</span>
      </h1>
      <p className="sm:text-lg">{children}</p>
    </section>
  );
}
