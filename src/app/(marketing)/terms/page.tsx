import { seo } from "@/config/seo";
export const generateMetadata = seo(
  "/terms",
  "Terms of Use",
  "Conditions for using the MISSING ERA website.",
);
import { Intro } from "@/components/ui/heading";
import Link from "next/link";
export default function Legal() {
  return (
    <article className="mx-auto max-w-3xl">
      <Intro label="Missing Era" title="Terms of Use" accent="">
        Conditions for using the MISSING ERA website.
      </Intro>
      {[
        [
          "Website information",
          "This site describes our team and services. Submitting an inquiry does not establish a contract or confirm a meeting.",
        ],
        [
          "Projects",
          "Scope, fees, deadlines, deliverables and support are agreed separately in writing.",
        ],
        [
          "Acceptable use",
          "Submit accurate information you have permission to share. Do not disrupt the service, submit malicious content or attempt unauthorized access.",
        ],
        [
          "Intellectual property",
          "Our branding and materials belong to their respective owners. Ask permission before reusing them.",
        ],
        [
          "External sites",
          "Linked projects and profiles operate under their own terms and privacy practices.",
        ],
        [
          "Questions and updates",
          "We may update these terms as the site changes. Contact us with questions about using the site.",
        ],
      ].map(([heading, copy], i) => (
        <section key={heading} className="mb-8">
          <h2 className="text-2xl mb-2">
            {i + 1}. {heading}
          </h2>
          <p>{copy}</p>
        </section>
      ))}
      <Link prefetch={false} className="text-brand" href="/contact">
        Contact us →
      </Link>
    </article>
  );
}
