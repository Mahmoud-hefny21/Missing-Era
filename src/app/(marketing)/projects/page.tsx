import { seo } from "@/config/seo";
export const generateMetadata = seo(
  "/projects",
  "Projects",
  "Browse approved live software projects by MISSING ERA.",
);
import { ProjectGrid } from "@/features/projects/components/project-grid";
import { Intro } from "@/components/ui/heading";
import { Cta } from "@/features/home/components/cta";
export default async function Projects({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  return (
    <>
      <Intro label="Portfolio" title="Explore Our" accent="Work">
        Explore the applications and business systems we build. Each published
        project links directly to the live product.
      </Intro>
      <ProjectGrid category={(await searchParams).category} />
      <Cta />
    </>
  );
}
