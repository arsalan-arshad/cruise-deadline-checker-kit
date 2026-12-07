import type { Metadata } from "next";
import { GuideLayout } from "@/components/GuideLayout";
import { absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Cruise forum selection clauses",
  description:
    "What a forum selection clause is on a cruise ticket, and Carnival Corp. v. Shute, 499 U.S. 585 (1991).",
  alternates: {
    canonical: absoluteUrl("/guides/cruise-forum-selection-clause/"),
  },
  openGraph: {
    title: "Cruise forum selection clauses | Cruise Claim Deadline Checker",
    url: absoluteUrl("/guides/cruise-forum-selection-clause/"),
  },
};

export default function ForumGuidePage() {
  return (
    <GuideLayout title="What a cruise forum selection clause is">
      <p>
        A forum selection clause is contract language that names where a dispute
        must be brought—often a particular federal court, sometimes arbitration
        or a foreign court. Cruise ticket contracts usually include one.
      </p>
      <p>
        In Carnival Corp. v. Shute, 499 U.S. 585 (1991), the United States Supreme
        Court enforced a cruise forum selection clause. Courts still look at the
        specific clause and facts, so the named court can differ by cruise line
        and by itinerary when the contract says so.
      </p>
      <p>
        This checker shows the forum text from each line&apos;s published
        contract. It does not choose a court for you or say whether a clause
        will be enforced in your case.
      </p>
    </GuideLayout>
  );
}
