import { seo } from "@/config/seo";
export const generateMetadata = seo(
  "/about",
  "About",
  "Meet the three founders behind MISSING ERA and learn how we build software.",
);
import { Values } from "@/features/about/components/values";
import { FounderGrid } from "@/features/founders/components/founder-grid";
import { site } from "@/features/settings/server/site.queries";
import { Process } from "@/features/home/components/process";
import { Intro, Heading } from "@/components/ui/heading";
import { Cta } from "@/features/home/components/cta";
export default async function About() {
  return (
    <>
      <Intro
        label="About Missing Era"
        title="Engineering ideas into"
        accent="reliable digital products."
      >
        {(await site()).content.introduction}
      </Intro>
      <Heading>What we do</Heading>
      <p className="mb-8 max-w-2xl">
        We bring product design, full-stack development, testing, application
        security and AI together to build software around the way your business
        works.
      </p>
      <Values />
      <FounderGrid />
      <div className="mt-14 sm:mt-20">
        <Process />
      </div>
      <Cta />
    </>
  );
}
