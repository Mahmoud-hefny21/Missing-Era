import { site } from "@/features/settings/server/site.queries";
import { brand } from "@/config/media";
export function seo(path: string, label: string, copy: string) {
  return async () => {
    const { settings: s } = await site();
    const title = label ? label + " | " + s.seoTitle : s.seoTitle;
    const description = copy || s.seoDescription;
    return {
      title,
      description,
      alternates: { canonical: path },
      openGraph: {
        title,
        description,
        url: path,
        images: [brand("earth-ai")],
      },
    };
  };
}
