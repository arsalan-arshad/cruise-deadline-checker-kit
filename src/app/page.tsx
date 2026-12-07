import Link from "next/link";
import { Checker } from "@/components/Checker";
import { Disclaimer } from "@/components/Disclaimer";
import { JsonLd } from "@/components/JsonLd";
import { getLines } from "@/lib/data";
import { homeWebApplicationJsonLd } from "@/lib/jsonld";
import { absoluteUrl } from "@/lib/site";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Cruise Claim Deadline Checker",
  description:
    "Pick a cruise line and date to see written-notice and suit-filing deadlines from the published ticket contract. Information only, not legal advice.",
  alternates: { canonical: absoluteUrl("/") },
  openGraph: {
    title: "Cruise Claim Deadline Checker",
    description:
      "Shows notice and suit deadlines from each cruise line's published ticket contract. Information only, not legal advice.",
    url: absoluteUrl("/"),
  },
};

export default function Home() {
  const lines = getLines();

  return (
    <main
      id="main-content"
      className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-10 px-6 py-12"
    >
      <JsonLd data={homeWebApplicationJsonLd()} />
      <header className="space-y-3">
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
          Cruise Claim Deadline Checker
        </h1>
        <p className="text-base leading-7 text-slate-700">
          Pick a cruise line, a claim type, and a date to see the written-notice
          and suit-filing deadlines stated in that line&apos;s published ticket
          contract.
        </p>
        <Disclaimer />
      </header>

      <Checker />

      <section className="space-y-3" aria-labelledby="how-heading">
        <h2 id="how-heading" className="text-lg font-semibold text-slate-900">
          How this works
        </h2>
        <ul className="list-disc space-y-2 pl-5 text-sm leading-6 text-slate-700">
          <li>
            We quote each cruise line&apos;s published ticket contract and do
            date arithmetic in your browser.
          </li>
          <li>
            The dates you enter stay in memory on this page. They are not stored
            and not put in the web address.
          </li>
          <li>
            Your own ticket controls. Read the source contract and speak to a
            licensed maritime attorney quickly if you have a claim.
          </li>
        </ul>
      </section>

      <section className="space-y-3" aria-labelledby="lines-heading">
        <h2 id="lines-heading" className="text-lg font-semibold text-slate-900">
          Cruise line pages
        </h2>
        <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
          {lines.map((line) => (
            <li key={line.id}>
              <Link
                href={`/${line.slug}/`}
                className="underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-700"
              >
                {line.name} injury claim deadline
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-2 text-sm text-slate-700">
        <h2 className="text-lg font-semibold text-slate-900">Guides</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <Link
              href="/guides/why-6-months-and-1-year/"
              className="underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-700"
            >
              Why contracts use six months and one year
            </Link>
          </li>
          <li>
            <Link
              href="/guides/cruise-forum-selection-clause/"
              className="underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-700"
            >
              What a cruise forum selection clause is
            </Link>
          </li>
          <li>
            <Link
              href="/guides/how-written-notice-is-sent/"
              className="underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-700"
            >
              How written notice is usually sent
            </Link>
          </li>
        </ul>
      </section>
    </main>
  );
}
