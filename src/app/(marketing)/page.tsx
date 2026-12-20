import { seo } from "@/config/seo";
export const generateMetadata = seo("/", "", "");
import { Hero } from "@/features/home/components/hero";
import { Process } from "@/features/home/components/process";
import { Cta } from "@/features/home/components/cta";
import { Values } from "@/features/about/components/values";
import { ProjectGrid } from "@/features/projects/components/project-grid";
import { ServiceGrid } from "@/features/services/components/service-grid";
import { Heading } from "@/components/ui/heading";
import { Skeleton } from "@/components/feedback/skeleton";
import { Suspense } from "react";
import { headers } from "next/headers";
import { env } from "@/lib/env/server-env";
import Link from "next/link";
import { brand } from "@/config/media";
export default async function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        nonce={(await headers()).get("x-nonce") ?? undefined}
      >
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "MISSING ERA",
          url: env.NEXT_PUBLIC_SITE_URL,
          logo: brand("logo-horizontal"),
        })}
      </script>
      <div className="space-y-14 sm:space-y-20">
        <Hero />
        <section>
          <Heading
            eyebrow="What We Do"
            action={
              <Link
                prefetch={false}
                className="inline-flex items-center gap-1 rounded-full border border-brand/25 bg-brand/8 px-3 py-1 text-xs font-semibold text-brand hover:bg-brand/15"
                href="/services"
              >
                View all →
              </Link>
            }
          >
            Our Services
          </Heading>
          <Suspense fallback={<Skeleton count={5} />}>
            <ServiceGrid preview />
          </Suspense>
        </section>
        <Process />
        <section>
          <Heading eyebrow="Core Principles">Why MISSING ERA</Heading>
          <Values />
        </section>
        <section>
          <Heading
            eyebrow="Selected Work"
            action={
              <Link
                prefetch={false}
                className="inline-flex items-center gap-1 rounded-full border border-brand/25 bg-brand/8 px-3 py-1 text-xs font-semibold text-brand hover:bg-brand/15"
                href="/projects"
              >
                All projects →
              </Link>
            }
          >
            Featured Projects
          </Heading>
          <Suspense fallback={<Skeleton />}>
            <ProjectGrid featured />
          </Suspense>
        </section>
      </div>
      <Cta />
    </>
  );
}
