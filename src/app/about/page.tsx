import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Disclaimer } from "@/components/Disclaimer";
import { getLines, getMeta } from "@/lib/data";
import { absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description:
    "How cruise ticket contract deadlines are collected and verified for this checker. Information only, not legal advice.",
  alternates: { canonical: absoluteUrl("/about/") },
  openGraph: {
    title: "About | Cruise Claim Deadline Checker",
    url: absoluteUrl("/about/"),
  },
};

export default function AboutPage() {
  const lines = getLines();
  const meta = getMeta();

  return (
    <main id="main-content" className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-6 py-12">
      <Breadcrumbs items={[{ href: "/", label: "Home" }, { label: "About" }]} />
      <header className="space-y-3">
        <h1 className="text-3xl font-semibold text-slate-900">About</h1>
        <p className="text-base leading-7 text-slate-700">
          This site quotes each cruise line&apos;s published passenger ticket
          contract and does date arithmetic in your browser. It does not look at
          anyone&apos;s facts and does not say whether a claim is valid.
        </p>
      </header>

      {!meta.attorneyReviewed ? (
        <p className="rounded-md border border-amber-400 bg-amber-50 p-3 text-sm text-amber-950">
          Not yet reviewed by an attorney.
        </p>
      ) : null}

      <section className="space-y-2 text-sm leading-6 text-slate-700">
        <h2 className="text-lg font-semibold text-slate-900">Method</h2>
        <p>
          Rules come from each carrier&apos;s own published contract when we can
          read it. Each entry keeps the clause quote, clause reference, source
          URL, version label, version date when shown, and the date a human last
          verified the clause. Data version: {meta.dataVersion}. Last full
          review: {meta.lastFullReview}.
        </p>
        <p>
          Status meanings follow the data legend: verified, verified-undated,
          verified-partial, and unverified-secondary. Unverified-secondary lines
          are labelled as not confirmed in the contract.
        </p>
      </section>

      <section className="space-y-3" aria-labelledby="sources-heading">
        <h2 id="sources-heading" className="text-lg font-semibold text-slate-900">
          Sources
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[40rem] border-collapse text-left text-sm text-slate-800">
            <thead>
              <tr className="border-b border-slate-300">
                <th scope="col" className="py-2 pr-3 font-medium">
                  Line
                </th>
                <th scope="col" className="py-2 pr-3 font-medium">
                  Status
                </th>
                <th scope="col" className="py-2 pr-3 font-medium">
                  Version
                </th>
                <th scope="col" className="py-2 pr-3 font-medium">
                  Version date
                </th>
                <th scope="col" className="py-2 pr-3 font-medium">
                  Verified
                </th>
                <th scope="col" className="py-2 font-medium">
                  Source
                </th>
              </tr>
            </thead>
            <tbody>
              {lines.map((line) => (
                <tr key={line.id} className="border-b border-slate-200 align-top">
                  <td className="py-2 pr-3">
                    <Link href={`/${line.slug}/`} className="underline">
                      {line.name}
                    </Link>
                  </td>
                  <td className="py-2 pr-3">{line.verificationStatus}</td>
                  <td className="py-2 pr-3">{line.source.versionLabel}</td>
                  <td className="py-2 pr-3">
                    {line.source.versionDate ?? "not shown"}
                  </td>
                  <td className="py-2 pr-3">
                    {line.source.verifiedAt ?? "not verified"}
                  </td>
                  <td className="py-2">
                    <a
                      href={line.source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline"
                    >
                      Contract
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-2 text-sm leading-6 text-slate-700">
        <h2 className="text-lg font-semibold text-slate-900">Operator</h2>
        <p>
          Built and operated by{" "}
          <a
            href="https://arsalandev.studio"
            className="underline"
            rel="noopener noreferrer"
          >
            ArsalanDev
          </a>{" "}
          (
          <a
            href="https://arsalandev.studio"
            className="underline"
            rel="noopener noreferrer"
          >
            arsalandev.studio
          </a>
          ). Contact:{" "}
          <a href="mailto:contact@arsalandev.studio" className="underline">
            contact@arsalandev.studio
          </a>
          .
        </p>
      </section>

      <section className="space-y-2 text-sm leading-6 text-slate-700">
        <h2 className="text-lg font-semibold text-slate-900">Corrections</h2>
        <p>
          If you find an error in a quote or number, email{" "}
          <a href="mailto:contact@arsalandev.studio" className="underline">
            contact@arsalandev.studio
          </a>
          . Fixes are logged in the{" "}
          <Link href="/changes/" className="underline">
            change log
          </Link>
          .
        </p>
      </section>

      <Disclaimer />
    </main>
  );
}
