import { ArrowUpRight, Mail, Phone } from "lucide-react";
import type { settings } from "@/config/defaults";

export function Details({ info: s }: { info: typeof settings }) {
  const socials = Object.entries({
    WhatsApp: s.whatsapp && "https://wa.me/" + s.whatsapp.replace(/\D/g, ""),
    LinkedIn: s.linkedin,
    GitHub: s.github,
    Instagram: s.instagram,
  }).filter((entry): entry is [string, string] => Boolean(entry[1]));

  if (!s.email && !s.phone && !socials.length) return null;

  return (
    <div className="flex flex-col items-start gap-2.5 text-sm">
      {s.email && (
        <a
          className="inline-flex items-center gap-2 text-copy hover:text-brand"
          href={"mailto:" + s.email}
        >
          <Mail size={15} className="shrink-0 text-brand" aria-hidden="true" />
          <span>{s.email}</span>
        </a>
      )}
      {s.phone && (
        <a
          className="inline-flex items-center gap-2 text-copy hover:text-brand"
          href={"tel:" + s.phone}
        >
          <Phone size={15} className="shrink-0 text-brand" aria-hidden="true" />
          <span>{s.phone}</span>
        </a>
      )}
      {socials.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-1">
          {socials.map(([label, href]) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-line bg-soft/70 px-2.5 py-1 text-xs font-medium text-copy hover:border-brand/40 hover:text-brand"
            >
              {label}
              <ArrowUpRight size={13} aria-hidden="true" />
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
