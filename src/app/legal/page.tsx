import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Disclaimer } from "@/components/Disclaimer";
import {
  PRIVACY_STATEMENT,
  SHORT_DISCLAIMER,
} from "@/content/disclaimer";
import { absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Legal",
  description:
    "Disclaimer, privacy statement, and terms for the Cruise Claim Deadline Checker.",
  alternates: { canonical: absoluteUrl("/legal/") },
  openGraph: {
    title: "Legal | Cruise Claim Deadline Checker",
    url: absoluteUrl("/legal/"),
  },
};

export default function LegalPage() {
  return (
    <main id="main-content" className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-6 py-12">
      <Breadcrumbs items={[{ href: "/", label: "Home" }, { label: "Legal" }]} />
      <h1 className="text-3xl font-semibold text-slate-900">Legal</h1>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">Disclaimer</h2>
        <p className="text-sm leading-6 text-slate-800">{SHORT_DISCLAIMER}</p>
        <Disclaimer />
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">Privacy</h2>
        <p className="text-sm leading-6 text-slate-800">{PRIVACY_STATEMENT}</p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">Terms</h2>
        <p className="text-sm leading-6 text-slate-800">
          TODO: lawyer-drafted terms of use (information only, no warranty, no
          attorney-client relationship, liability limits as allowed). Until that
          text is added, the disclaimer above is the controlling notice on this
          site.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">Operator contact</h2>
        <p className="text-sm leading-6 text-slate-800">
          Site operator:{" "}
          <a
            href="https://arsalandev.studio"
            className="underline"
            rel="noopener noreferrer"
          >
            ArsalanDev / arsalandev.studio
          </a>
          . Email:{" "}
          <a href="mailto:contact@arsalandev.studio" className="underline">
            contact@arsalandev.studio
          </a>
          . This is contact credit only; it does not create an attorney-client
          relationship.
        </p>
      </section>
    </main>
  );
}
