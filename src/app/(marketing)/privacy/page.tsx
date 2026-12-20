import { seo } from "@/config/seo";
export const generateMetadata = seo(
  "/privacy",
  "Privacy Policy",
  "How we handle information shared with MISSING ERA.",
);
import { Intro } from "@/components/ui/heading";
import Link from "next/link";
export default function Legal() {
  return (
    <article className="mx-auto max-w-3xl">
      <Intro label="Missing Era" title="Privacy Policy" accent="">
        How we handle information shared with MISSING ERA.
      </Intro>
      {[
        [
          "What we collect",
          "We collect the contact details, project information, consent and scheduling preferences you submit. Please keep passwords, payment information and confidential records out of the form.",
        ],
        [
          "How we use information",
          "We review requirements, respond to requests and arrange consultations. We store your theme preference locally. We use session cookies for administration and hashed identifiers to limit abuse.",
        ],
        [
          "Service providers",
          "Our hosting, database, public image and email providers process information to operate this site. These services may process data outside your country.",
        ],
        [
          "Retention and access",
          "Authorized team members can access inquiries for follow-up. We review archived inquiries for deletion after twelve months, subject to ongoing agreements and recordkeeping needs.",
        ],
        [
          "Your choices",
          "Use the contact form to ask about your information, request corrections or deletion, or withdraw permission for further contact.",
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
