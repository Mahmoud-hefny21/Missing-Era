import { links } from "@/config/navigation";
import { env } from "@/lib/env/server-env";
export default function sitemap() {
  return [...Object.values(links), "/privacy", "/terms"].map((path) => ({
    url: new URL(path, env.NEXT_PUBLIC_SITE_URL).href,
  }));
}
