import type { Metadata } from "next";
import changelog from "../../../data/changelog.json";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Disclaimer } from "@/components/Disclaimer";
import { JsonLd } from "@/components/JsonLd";
import { changesItemListJsonLd } from "@/lib/jsonld";
import { absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Change log",
  description:
    "History of cruise ticket contract rule updates used by this checker.",
  alternates: { canonical: absoluteUrl("/changes/") },
  openGraph: {
    title: "Change log | Cruise Claim Deadline Checker",
    url: absoluteUrl("/changes/"),
  },
};

type ChangelogEntry = {
  date: string;
  lineId: string;
  type: string;
  summary: string;
  sourceUrl?: string;
  verifiedBy?: string;
  attorneyReviewed?: boolean;
};

export default function ChangesPage() {
  const entries = changelog.entries as ChangelogEntry[];

  return (
    <main id="main-content" className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-6 py-12">
      <JsonLd
        data={changesItemListJsonLd(
          entries.map((entry) => ({
            date: entry.date,
            summary: entry.summary,
          })),
        )}
      />
      <Breadcrumbs
        items={[{ href: "/", label: "Home" }, { label: "Changes" }]}
      />
      <header className="space-y-3">
        <h1 className="text-3xl font-semibold text-slate-900">Change log</h1>
        <p className="text-base leading-7 text-slate-700">
          Updates to the rules table when contracts are re-read. Automation never
          edits the rules file; a human does after reading the contract.
        </p>
      </header>

      <ol className="space-y-4">
        {entries.map((entry) => (
          <li
            key={`${entry.date}-${entry.lineId}-${entry.type}`}
            className="rounded-md border border-slate-200 p-4 text-sm text-slate-800"
          >
            <p className="font-medium">
              <time dateTime={entry.date}>{entry.date}</time>
              {" · "}
              {entry.lineId} · {entry.type}
            </p>
            <p className="mt-2 leading-6">{entry.summary}</p>
            {entry.sourceUrl ? (
              <p className="mt-2">
                <a
                  href={entry.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline"
                >
                  Source
                </a>
              </p>
            ) : null}
            {entry.verifiedBy ? (
              <p className="mt-1 text-slate-600">Verified by: {entry.verifiedBy}</p>
            ) : null}
          </li>
        ))}
      </ol>

      <Disclaimer />
    </main>
  );
}
