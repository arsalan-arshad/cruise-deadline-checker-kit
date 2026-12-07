import type { Line, Rule, Timing } from "./types";

function unitWord(unit: Timing["unit"], value: number): string {
  if (unit === "days") return value === 1 ? "day" : "days";
  if (unit === "months") return value === 1 ? "month" : "months";
  return value === 1 ? "year" : "years";
}

export function formatTiming(timing: Timing | null): string {
  if (!timing) return "Not extracted from the contract";
  return `${timing.value} ${unitWord(timing.unit, timing.value)} after ${timing.anchor}`;
}

export function formatService(serviceDays: number | null): string {
  if (serviceDays === null) return "Not stated in the extracted rule";
  return `${serviceDays} days after filing`;
}

export type LineFaq = {
  question: string;
  answer: string;
};

/** FAQ copy built only from fields already in the line data. */
export function buildLineFaqs(line: Line): LineFaq[] {
  const rule: Rule = line.rules.injury;
  const noticeText = rule.notice
    ? `${formatTiming(rule.notice)}${rule.clauseRef ? ` (${rule.clauseRef})` : ""}${
        rule.quote ? `. The contract text says: "${rule.quote}"` : ""
      }`
    : "Notice timing was not extracted from the contract. Check your ticket contract.";

  const suitText = rule.suit
    ? `${formatTiming(rule.suit)}${rule.clauseRef ? ` (${rule.clauseRef})` : ""}${
        rule.quote ? `. The contract text says: "${rule.quote}"` : ""
      }`
    : "Suit-filing timing was not extracted from the contract. Check your ticket contract.";

  const courtText = rule.forumQuote
    ? `${rule.forum.summary}${rule.forumClauseRef ? ` (${rule.forumClauseRef})` : ""}. The contract text says: "${rule.forumQuote}"`
    : `${rule.forum.summary}${rule.forumClauseRef ? ` (${rule.forumClauseRef})` : ""}`;

  const verifiedBit =
    line.source.verifiedAt != null
      ? ` Verified ${line.source.verifiedAt}.`
      : " Not verified in the carrier's own contract text.";

  const closer =
    " Information only, not legal advice; your own ticket contract controls.";

  return [
    {
      question: `What does the ${line.name} ticket contract say about notice of an injury claim?`,
      answer: `${noticeText}.${verifiedBit}${closer}`,
    },
    {
      question: `What does the ${line.name} ticket contract say about filing suit?`,
      answer: `${suitText}.${verifiedBit}${closer}`,
    },
    {
      question: `Which court does the ${line.name} ticket contract name?`,
      answer: `${courtText}.${verifiedBit}${closer}`,
    },
  ];
}
