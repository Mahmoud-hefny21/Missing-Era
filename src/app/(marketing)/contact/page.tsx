import { seo } from "@/config/seo";
export const generateMetadata = seo(
  "/contact",
  "Contact",
  "Request a consultation or share your project requirements with MISSING ERA.",
);
import { CalendarClock, ClipboardList, ShieldCheck } from "lucide-react";
import { ContactForm } from "@/features/contact/components/contact-form";
import { Details } from "@/features/contact/components/details";
import { site } from "@/features/settings/server/site.queries";
import { activeServices } from "@/features/services/server/service.queries";
import { local } from "@/lib/shared/meeting";
import { panel } from "@/components/ui/styles";

export default async function Contact({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const [{ settings }, rows, { service }] = await Promise.all([
    site(),
    activeServices(),
    searchParams,
  ]);

  const expectations = [
    [ClipboardList, "Technical review", "Reviewed directly by our engineers."],
    [
      CalendarClock,
      "Confirmed scheduling",
      `Times confirmed directly (${settings.timezone}).`,
    ],
    [ShieldCheck, "Private by default", "Keep secrets out; NDA on request."],
  ] as const;

  return (
    <div className="grid items-start gap-8 py-10 sm:py-14 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-12">
      <section className="space-y-5 lg:sticky lg:top-24">
        <div className="inline-flex items-center gap-2 rounded-full border border-brand/25 bg-brand/8 px-3 py-1 text-[11px] font-semibold tracking-[.15em] uppercase text-brand">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-brand" />
          <span>Contact Us</span>
        </div>
        <h1 className="text-4xl sm:text-5xl lg:text-[54px] leading-[1.08] tracking-[-.04em]">
          Let’s Build{" "}
          <span className="text-signal dark:text-brand">Something Great.</span>
        </h1>
        <p className="max-w-md text-sm sm:text-[15px] leading-relaxed">
          Tell us what you’re building—our team will review your scope and
          follow up with clear next steps.
        </p>

        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-brand/20 bg-panel shadow-md shadow-sky-950/5 dark:bg-panel/85 dark:shadow-none">
          {expectations.map(([Icon, title, copy]) => (
            <li key={title} className="flex items-center gap-3 px-4 py-3">
              <div className="grid size-8 shrink-0 place-content-center rounded-lg border border-brand/25 bg-brand/10 text-brand">
                <Icon size={15} aria-hidden="true" />
              </div>
              <div className="min-w-0 text-xs sm:text-[13px] leading-snug">
                <span className="font-semibold text-(--foreground)">
                  {title}
                </span>
                <span className="text-muted"> — {copy}</span>
              </div>
            </li>
          ))}
        </ul>

        <div className="empty:hidden rounded-2xl border border-brand/20 bg-panel p-4 shadow-md shadow-sky-950/5 dark:bg-panel/85 dark:shadow-none">
          <Details info={settings} />
        </div>
      </section>

      {rows.length ? (
        <ContactForm
          options={Object.fromEntries(rows.map((s) => [s.slug, s.title]))}
          service={
            typeof service === "string" &&
            rows.some((row) => row.slug === service)
              ? service
              : ""
          }
          today={local(new Date(), settings.timezone).slice(0, 10)}
          zone={settings.timezone}
        />
      ) : (
        <div className={panel + " border-brand/20 p-6 sm:p-8"}>
          <h2 className="text-xl font-bold">
            Consultation requests are temporarily unavailable
          </h2>
          <p className="mt-2 text-sm">
            Services are currently being updated. Please check back shortly or
            reach out using our direct contact channels.
          </p>
        </div>
      )}
    </div>
  );
}
