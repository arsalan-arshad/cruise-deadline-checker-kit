import type { Metadata } from "next";
import { GuideLayout } from "@/components/GuideLayout";
import { absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "How written notice is usually sent",
  description:
    "General description of written notice under cruise ticket contracts. No templates. Read your own contract for delivery details.",
  alternates: {
    canonical: absoluteUrl("/guides/how-written-notice-is-sent/"),
  },
  openGraph: {
    title: "How written notice is usually sent | Cruise Claim Deadline Checker",
    url: absoluteUrl("/guides/how-written-notice-is-sent/"),
  },
};

export default function NoticeGuidePage() {
  return (
    <GuideLayout title="How written notice is usually sent">
      <p>
        Many cruise ticket contracts require written notice of an injury claim
        within a set period after the incident. The contract often says who must
        receive the notice and how it should be delivered.
      </p>
      <p>
        Delivery details differ by line. Some call for mail to a legal
        department address printed in the contract; some mention registered
        mail or other methods. This site does not provide notice templates and
        does not say what to write.
      </p>
      <p>
        Use the line page and the &quot;Read the full contract&quot; link for
        the address and wording in that carrier&apos;s current published
        contract. Speak to a licensed maritime attorney promptly if you have a
        claim.
      </p>
    </GuideLayout>
  );
}
