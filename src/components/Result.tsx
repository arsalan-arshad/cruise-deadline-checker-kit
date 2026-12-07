"use client";

import { Disclaimer } from "@/components/Disclaimer";
import {
  DATE_PASSED_LINE,
  UNVERIFIED_LABEL,
} from "@/content/disclaimer";
import type { ComputedRule } from "@/lib/deadlines";
import { claimTypeLabel } from "@/lib/format";
import { formatService } from "@/lib/line-page";
import type { Line } from "@/lib/types";

const NULL_DEADLINE_DISPLAY = "Not extracted. Check your ticket contract.";

export type ResultProps = {
  line: Line;
  claimType: "injury" | "other";
  computed: ComputedRule | null;
  ruleMissing?: boolean;
  bookingWarning?: string | null;
  today: string;
};

function countdownText(date: string, today: string): string {
  const start = Date.parse(`${today}T00:00:00Z`);
  const end = Date.parse(`${date}T00:00:00Z`);
  const days = Math.round((end - start) / 86_400_000);
  if (days === 0) return "This date is today according to the contract text.";
  if (days > 0) return `${days} days from today according to the contract text.`;
  return DATE_PASSED_LINE;
}

export function Result({
  line,
  claimType,
  computed,
  ruleMissing = false,
  bookingWarning = null,
  today,
}: ResultProps) {
  const unverified = line.verificationStatus === "unverified-secondary";
  const showStatusWarning = line.verificationStatus !== "verified";
  const warnFlags = line.flags.filter(
    (flag) => flag.severity === "warn" || flag.severity === "block",
  );
  const rule = claimType === "injury" ? line.rules.injury : line.rules.other;

  async function copySummary() {
    const parts: string[] = [
      `${line.name} — ${claimTypeLabel(claimType)}`,
    ];
    if (unverified) {
      parts.push(UNVERIFIED_LABEL);
    }
    if (showStatusWarning) {
      for (const flag of warnFlags) {
        parts.push(flag.publicMessage);
      }
    }
    if (bookingWarning) {
      parts.push(bookingWarning);
    }
    if (ruleMissing || !rule) {
      parts.push(
        "Deadlines for this claim type were not extracted. Check your ticket contract.",
      );
    } else if (computed) {
      parts.push(
        `Written notice: ${computed.notice.date ?? NULL_DEADLINE_DISPLAY} (${computed.notice.date ? computed.notice.label : "not extracted"})`,
      );
      parts.push(
        `Suit filing: ${computed.suit.date ?? NULL_DEADLINE_DISPLAY} (${computed.suit.date ? computed.suit.label : "not extracted"})`,
      );
      parts.push(
        `Service of process: ${
          computed.serviceDays !== null
            ? `within ${computed.serviceDays} days after filing`
            : formatService(null, line.verificationStatus)
        }`,
      );
      if (rule.resolution === "arbitration") {
        parts.push(`Resolution: arbitration. ${rule.forum.summary}`);
      } else {
        parts.push(`Forum: ${rule.forum.summary}`);
      }
      parts.push(`Clause: ${rule.clauseRef}`);
      parts.push(
        `Contract version: ${line.source.versionLabel}. Version date: ${line.source.versionDate ?? "not shown by the cruise line"}. Verified: ${line.source.verifiedAt ?? "not verified in the carrier text"}.`,
      );
      parts.push(`Source: ${line.source.url}`);
    }
    parts.push(
      "This summary is information only, not legal advice. It does not include the date you entered.",
    );
    await navigator.clipboard.writeText(parts.join("\n"));
  }

  return (
    <section
      className="flex flex-col gap-4"
      aria-live="polite"
      aria-atomic="false"
      aria-label="Deadline result"
      tabIndex={-1}
    >
      <header className="space-y-1">
        <h2 className="text-xl font-semibold text-slate-900">{line.name}</h2>
        <p className="text-sm text-slate-700">{claimTypeLabel(claimType)}</p>
      </header>

      {unverified ? (
        <p className="rounded-md border border-amber-400 bg-amber-50 p-3 text-sm text-amber-950">
          {UNVERIFIED_LABEL}
        </p>
      ) : null}

      {showStatusWarning
        ? warnFlags.map((flag) => (
            <p
              key={flag.code}
              className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950"
            >
              {flag.publicMessage}
            </p>
          ))
        : null}

      {bookingWarning ? (
        <p className="rounded-md border border-slate-300 bg-slate-50 p-3 text-sm text-slate-800">
          {bookingWarning}
        </p>
      ) : null}

      {ruleMissing || !rule || !computed ? (
        <p className="text-sm text-slate-800">
          Deadlines for this claim type were not extracted. Check your ticket
          contract.
        </p>
      ) : (
        <>
          <div className="space-y-2 rounded-md border border-slate-200 p-4">
            <h3 className="font-medium text-slate-900">
              Written notice deadline
              {unverified ? " (not confirmed in the contract)" : ""}
            </h3>
            {computed.notice.date ? (
              <>
                <p className="text-lg text-slate-900">{computed.notice.date}</p>
                <p className="text-sm text-slate-600">{computed.notice.label}</p>
                <p className="text-sm text-slate-700">
                  {countdownText(computed.notice.date, today)}
                </p>
                {rule.notice?.delivery ? (
                  <p className="text-sm text-slate-600">{rule.notice.delivery}</p>
                ) : null}
              </>
            ) : (
              <p className="text-sm text-slate-800">{NULL_DEADLINE_DISPLAY}</p>
            )}
          </div>

          <div className="space-y-2 rounded-md border border-slate-200 p-4">
            <h3 className="font-medium text-slate-900">
              Lawsuit must be filed by
              {unverified ? " (not confirmed in the contract)" : ""}
            </h3>
            {computed.suit.date ? (
              <>
                <p className="text-lg text-slate-900">{computed.suit.date}</p>
                <p className="text-sm text-slate-600">{computed.suit.label}</p>
                <p className="text-sm text-slate-700">
                  {countdownText(computed.suit.date, today)}
                </p>
              </>
            ) : (
              <p className="text-sm text-slate-800">{NULL_DEADLINE_DISPLAY}</p>
            )}
            {computed.serviceDays !== null ? (
              <p className="text-sm text-slate-700">
                and the defendant served within {computed.serviceDays} days after
                filing
              </p>
            ) : (
              <p className="text-sm text-slate-700">
                {formatService(null, line.verificationStatus)}
              </p>
            )}
          </div>

          <div className="space-y-2 rounded-md border border-slate-200 p-4">
            <h3 className="font-medium text-slate-900">
              {rule.resolution === "arbitration"
                ? "Arbitration"
                : "Required court"}
            </h3>
            {rule.resolution === "arbitration" ? (
              <p className="text-sm text-slate-800">
                This claim type is directed to arbitration under the contract
                text. {rule.forum.summary}
              </p>
            ) : (
              <>
                <p className="text-sm text-slate-800">{rule.forum.summary}</p>
                {rule.forum.courts.length > 0 ? (
                  <ul className="list-disc pl-5 text-sm text-slate-700">
                    {rule.forum.courts.map((court) => (
                      <li key={court}>{court}</li>
                    ))}
                  </ul>
                ) : null}
                {rule.forum.fallback ? (
                  <p className="text-sm text-slate-600">
                    Fallback: {rule.forum.fallback}
                  </p>
                ) : null}
                {rule.forum.conditions ? (
                  <p className="text-sm text-slate-600">{rule.forum.conditions}</p>
                ) : null}
              </>
            )}
          </div>

          <div className="space-y-2 rounded-md border border-slate-200 p-4">
            <h3 className="font-medium text-slate-900">Contract clause</h3>
            <p className="text-sm text-slate-600">{rule.clauseRef}</p>
            {rule.quote ? (
              <blockquote className="border-l-4 border-slate-300 pl-3 text-sm leading-6 text-slate-800">
                {rule.quote}
              </blockquote>
            ) : (
              <p className="text-sm text-slate-800">
                Clause quote not available for this entry. Check your ticket
                contract.
              </p>
            )}
            <a
              className="text-sm font-medium text-slate-900 underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-700"
              href={line.source.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              Read the full contract
            </a>
          </div>
        </>
      )}

      <div className="space-y-1 rounded-md border border-slate-200 p-4 text-sm text-slate-800">
        <p>
          Contract version: {line.source.versionLabel}. Version date:{" "}
          {line.source.versionDate ?? "not shown by the cruise line"}. We last
          verified:{" "}
          {line.source.verifiedAt ?? "not verified in the carrier text"}.
        </p>
      </div>

      <Disclaimer />

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          className="rounded-md border border-slate-400 bg-white px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-700"
          onClick={() => {
            void copySummary();
          }}
        >
          Copy summary
        </button>
        <button
          type="button"
          className="rounded-md border border-slate-400 bg-white px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-700"
          onClick={() => window.print()}
        >
          Print
        </button>
      </div>
    </section>
  );
}
