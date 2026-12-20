import Link from "next/link";
import { Logo } from "./logo";
import { wrap } from "../ui/styles";
import { links } from "@/config/navigation";
import { site } from "@/features/settings/server/site.queries";
import { activeServices } from "@/features/services/server/service.queries";
import { Details } from "@/features/contact/components/details";

export async function Footer() {
  const [{ content, settings }, services] = await Promise.all([
    site(),
    activeServices(),
  ]);
  const hasContact = Boolean(
    settings.email ||
    settings.phone ||
    settings.whatsapp ||
    settings.linkedin ||
    settings.github ||
    settings.instagram,
  );
  const heading =
    "mb-2.5 text-[11px] font-semibold tracking-[.16em] uppercase text-brand";

  return (
    <footer className="relative mt-16 overflow-hidden border-t border-brand/20 bg-(--background-elevated)">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-brand/60 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_90%_at_50%_0%,color-mix(in_srgb,var(--accent)_7%,transparent),transparent_75%)]"
      />
      <div className={wrap + " relative py-7 sm:py-9 text-[13px] text-copy"}>
        <div
          className={
            "grid grid-cols-[0.8fr_1.2fr] gap-x-5 gap-y-6 " +
            (hasContact
              ? "lg:grid-cols-[1.45fr_0.7fr_1.1fr_1fr] lg:gap-8"
              : "lg:grid-cols-[1.5fr_0.75fr_1.05fr] lg:gap-10")
          }
        >
          <div className="col-span-2 lg:col-span-1">
            <Logo />
            <p className="mt-2 max-w-xs text-xs sm:text-[13px] leading-relaxed">
              {content.footer}
            </p>
          </div>

          <nav aria-label="Footer company" className="col-span-1">
            <div className={heading}>Company</div>
            <ul className="flex flex-col gap-1.5">
              {Object.entries(links).map(([label, path]) => (
                <li key={path}>
                  <Link
                    prefetch={false}
                    href={path}
                    className="inline-block font-medium text-copy hover:text-brand"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Footer services" className="col-span-1">
            <div className={heading}>Services</div>
            <ul className="flex flex-col gap-1.5">
              {services.map((s) => (
                <li key={s.slug}>
                  <Link
                    prefetch={false}
                    href={"/services#" + s.slug}
                    className="inline-block leading-snug font-medium text-copy hover:text-brand"
                  >
                    {s.title.replace("Quality Assurance", "QA")}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {hasContact && (
            <div className="col-span-2 lg:col-span-1">
              <div className={heading}>Contact</div>
              <Details info={settings} />
            </div>
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t pt-4 text-xs text-muted">
          <span>© {new Date().getFullYear()} MISSING ERA</span>
          <div className="flex items-center gap-3">
            <Link
              prefetch={false}
              href="/privacy"
              className="font-medium text-copy hover:text-brand"
            >
              Privacy Policy
            </Link>
            <span aria-hidden="true" className="text-brand/50">
              •
            </span>
            <Link
              prefetch={false}
              href="/terms"
              className="font-medium text-copy hover:text-brand"
            >
              Terms of Use
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
