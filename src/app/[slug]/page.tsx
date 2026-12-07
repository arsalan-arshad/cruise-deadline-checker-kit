import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Checker } from "@/components/Checker";
import { Disclaimer } from "@/components/Disclaimer";
import { JsonLd } from "@/components/JsonLd";
import { getLineBySlug, getLines } from "@/lib/data";
import { linePageJsonLd } from "@/lib/jsonld";
import {
  buildLineFaqs,
  formatService,
  formatTiming,
} from "@/lib/line-page";
import {
  absoluteUrl,
  linePageDescription,
  linePageTitle,
} from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return getLines().map((line) => ({ slug: line.slug }));
}

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const line = getLineBySlug(slug);
  if (!line) return {};
  const title = linePageTitle(line.name);
  const description = linePageDescription(line.name);
  const url = absoluteUrl(`/${line.slug}/`);
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: "article",
    },
  };
}

export default async function CruiseLinePage({ params }: PageProps) {
  const { slug } = await params;
  const line = getLineBySlug(slug);
  if (!line) notFound();

  const injury = line.rules.injury;
  const faqs = buildLineFaqs(line);
  const warnFlags = line.flags.filter(
    (flag) => flag.severity === "warn" || flag.severity === "block",
  );

  return (
    <main
      id="main-content"
      className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-6 py-12"
    >
      <JsonLd data={linePageJsonLd(line)} />
      <Breadcrumbs
        items={[
          { href: "/", label: "Home" },
          { label: line.name },
        ]}
      />

      <header className="space-y-3">
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
          {line.name} Cruise Injury Claim Deadline: Notice, Suit, Court
        </h1>
        <p className="text-sm text-slate-700">
          Contract version: {line.source.versionLabel}. Version date:{" "}
          {line.source.versionDate ?? "not shown by the cruise line"}. We last
          verified:{" "}
          {line.source.verifiedAt ?? "not verified in the carrier text"}.
        </p>
      </header>

      {line.verificationStatus !== "verified"
        ? warnFlags.map((flag) => (
            <p
              key={flag.code}
              className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950"
            >
              {flag.publicMessage}
            </p>
          ))
        : null}

      <section aria-labelledby="summary-heading" className="space-y-3">
        <h2 id="summary-heading" className="text-lg font-semibold text-slate-900">
          What the contract text says (injury claims)
        </h2>
        <div className="w-full overflow-x-auto">
        <table className="w-full min-w-[18rem] border-collapse text-left text-sm text-slate-800">
          <tbody>
            <tr className="border-b border-slate-200">
              <th scope="row" className="py-2 pr-4 font-medium">
                Written notice
              </th>
              <td className="py-2">{formatTiming(injury.notice)}</td>
            </tr>
            <tr className="border-b border-slate-200">
              <th scope="row" className="py-2 pr-4 font-medium">
                Suit filing
              </th>
              <td className="py-2">{formatTiming(injury.suit)}</td>
            </tr>
            <tr className="border-b border-slate-200">
              <th scope="row" className="py-2 pr-4 font-medium">
                Service of process
              </th>
              <td className="py-2">
                {formatService(injury.serviceDays, line.verificationStatus)}
              </td>
            </tr>
            <tr className="border-b border-slate-200">
              <th scope="row" className="py-2 pr-4 font-medium">
                Forum
              </th>
              <td className="py-2">{injury.forum.summary}</td>
            </tr>
            <tr>
              <th scope="row" className="py-2 pr-4 font-medium">
                Resolution
              </th>
              <td className="py-2">{injury.resolution}</td>
            </tr>
          </tbody>
        </table>
        </div>
      </section>

      <section aria-labelledby="clause-heading" className="space-y-3">
        <h2 id="clause-heading" className="text-lg font-semibold text-slate-900">
          Contract clause
        </h2>
        <p className="text-sm text-slate-600">{injury.clauseRef}</p>
        {injury.quote ? (
          <blockquote className="border-l-4 border-slate-300 pl-3 text-sm leading-6 text-slate-800">
            {injury.quote}
          </blockquote>
        ) : (
          <p className="text-sm text-slate-800">
            Clause quote not available for this entry. Check your ticket
            contract.
          </p>
        )}
        {injury.forumClauseRef || injury.forumQuote ? (
          <div className="space-y-2">
            <p className="text-sm text-slate-600">
              {injury.forumClauseRef ?? "Forum clause"}
            </p>
            {injury.forumQuote ? (
              <blockquote className="border-l-4 border-slate-300 pl-3 text-sm leading-6 text-slate-800">
                {injury.forumQuote}
              </blockquote>
            ) : null}
          </div>
        ) : null}
        <a
          className="inline-block text-sm font-medium text-slate-900 underline"
          href={line.source.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          Read the full contract
        </a>
      </section>

      <section className="space-y-1 rounded-md border border-slate-200 p-4 text-sm text-slate-800">
        <p>
          Contract version: {line.source.versionLabel}. Version date:{" "}
          {line.source.versionDate ?? "not shown by the cruise line"}. We last
          verified:{" "}
          {line.source.verifiedAt ?? "not verified in the carrier text"}.
        </p>
      </section>

      <Disclaimer />

      <section aria-labelledby="faq-heading" className="space-y-4">
        <h2 id="faq-heading" className="text-lg font-semibold text-slate-900">
          FAQ
        </h2>
        {faqs.map((faq) => (
          <div key={faq.question} className="space-y-1">
            <h3 className="text-sm font-medium text-slate-900">{faq.question}</h3>
            <p className="text-sm leading-6 text-slate-700">{faq.answer}</p>
          </div>
        ))}
      </section>

      <section aria-labelledby="checker-heading" className="space-y-4">
        <h2
          id="checker-heading"
          className="text-lg font-semibold text-slate-900"
        >
          Calculate dates for {line.name}
        </h2>
        <Checker lineId={line.id} />
      </section>

      <nav className="flex flex-wrap gap-3 text-sm text-slate-700">
        <Link
          href="/"
          className="underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-700"
        >
          Back to checker
        </Link>
        <Link
          href="/guides/why-6-months-and-1-year/"
          className="underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-700"
        >
          Why six months and one year
        </Link>
        <Link
          href="/guides/cruise-forum-selection-clause/"
          className="underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-700"
        >
          Forum selection clauses
        </Link>
        <Link
          href="/guides/how-written-notice-is-sent/"
          className="underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-700"
        >
          How written notice is sent
        </Link>
        <Link
          href="/changes/"
          className="underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-700"
        >
          Change log
        </Link>
      </nav>
    </main>
  );
}
