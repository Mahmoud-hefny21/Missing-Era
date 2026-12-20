import { seo } from "@/config/seo";
export const generateMetadata = seo(
  "/services",
  "Services",
  "Explore full-stack engineering, testing, application security, AI and custom business systems.",
);
import { Intro } from "@/components/ui/heading";
import { ServiceGrid } from "@/features/services/components/service-grid";
import { Process } from "@/features/home/components/process";
import { Cta } from "@/features/home/components/cta";
export default function Services() {
  return (
    <>
      <Intro
        label="What we do"
        title="Technology services for"
        accent="real-world challenges."
      >
        From your first idea to a tested release, choose the support your
        product needs.
      </Intro>
      <ServiceGrid />
      <Process />
      <Cta />
    </>
  );
}
