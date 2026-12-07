import type { Metadata } from "next";
import { GuideLayout } from "@/components/GuideLayout";
import { absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Why six months and one year",
  description:
    "Federal floor for cruise notice and suit periods (46 U.S.C. § 30526) versus the three-year maritime default (46 U.S.C. § 30106).",
  alternates: {
    canonical: absoluteUrl("/guides/why-6-months-and-1-year/"),
  },
  openGraph: {
    title: "Why six months and one year | Cruise Claim Deadline Checker",
    url: absoluteUrl("/guides/why-6-months-and-1-year/"),
  },
};

export default function WhySixMonthsPage() {
  return (
    <GuideLayout title="Why contracts use six months and one year">
      <p>
        Many cruise ticket contracts set a short written-notice period and a
        one-year suit-filing period for injury, illness, or death claims. That
        pattern lines up with a federal floor for ocean-going vessels.
      </p>
      <p>
        Under 46 U.S.C. § 30526, a cruise line may not set less than six months
        for written notice or one year for suit on covered ocean-going vessels
        for personal injury or death. Contracts often use those floors as their
        own limits.
      </p>
      <p>
        The general maritime default limitation for personal injury is three
        years (46 U.S.C. § 30106). Ticket contracts can shorten that period for
        passengers within the federal floor above. Your own ticket controls.
      </p>
      <p>
        This page is background only. It does not say how any statute applies to
        a specific passenger or claim.
      </p>
    </GuideLayout>
  );
}
