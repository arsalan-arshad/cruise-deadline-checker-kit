import type { Anchor, Rule, Timing, Unit } from "./types";

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

export const NOT_EXTRACTED_LABEL =
  "Not extracted from the contract. Check your ticket contract.";

export type RuleInputDates = {
  /** Used for incident / claim-arose / cause-arose anchors. */
  incidentDate?: string;
  /** Used for cruise-end / disembarkation / termination anchors. */
  cruiseEndDate?: string;
};

export type DeadlineField = {
  date: string | null;
  label: string;
};

export type ComputedRule = {
  notice: DeadlineField;
  suit: DeadlineField;
  serviceDays: number | null;
  status: "computed" | "not-extracted";
};

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function formatUtc(year: number, month: number, day: number): string {
  return `${year}-${pad2(month)}-${pad2(day)}`;
}

function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function isValidIsoDate(value: string): boolean {
  const match = ISO_DATE.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12) return false;
  if (day < 1 || day > daysInMonth(year, month)) return false;
  return formatUtc(year, month, day) === value;
}

export function parseIsoDate(value: string): Date {
  if (!isValidIsoDate(value)) {
    throw new Error(`Invalid ISO date: ${value}`);
  }
  const match = ISO_DATE.exec(value);
  if (!match) {
    throw new Error(`Invalid ISO date: ${value}`);
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  return new Date(Date.UTC(year, month - 1, day));
}

function parts(value: string): { year: number; month: number; day: number } {
  const date = parseIsoDate(value);
  return {
    year: date.getUTCFullYear(),
    month: date.getUTCMonth() + 1,
    day: date.getUTCDate(),
  };
}

export function addDays(date: string, n: number): string {
  const utc = parseIsoDate(date);
  utc.setUTCDate(utc.getUTCDate() + n);
  return formatUtc(
    utc.getUTCFullYear(),
    utc.getUTCMonth() + 1,
    utc.getUTCDate(),
  );
}

export function addMonths(date: string, n: number): string {
  const { year, month, day } = parts(date);
  const totalMonths = year * 12 + (month - 1) + n;
  const nextYear = Math.floor(totalMonths / 12);
  const nextMonthIndex = ((totalMonths % 12) + 12) % 12;
  const nextMonth = nextMonthIndex + 1;
  const clampedDay = Math.min(day, daysInMonth(nextYear, nextMonth));
  return formatUtc(nextYear, nextMonth, clampedDay);
}

export function addYears(date: string, n: number): string {
  return addMonths(date, 12 * n);
}

function addByUnit(date: string, unit: Unit, value: number): string {
  switch (unit) {
    case "days":
      return addDays(date, value);
    case "months":
      return addMonths(date, value);
    case "years":
      return addYears(date, value);
  }
}

function unitWord(unit: Unit, value: number): string {
  if (unit === "days") return value === 1 ? "day" : "days";
  if (unit === "months") return value === 1 ? "month" : "months";
  return value === 1 ? "year" : "years";
}

function anchorPhrase(anchor: Anchor): string {
  switch (anchor) {
    case "incident":
      return "the incident";
    case "disembarkation":
      return "disembarkation";
    case "cruise-termination":
      return "the end of the cruise";
    case "scheduled-termination":
      return "the scheduled end of the cruise";
    case "claim-arose":
      return "the claim arose";
    case "cause-arose":
      return "the cause of action arose";
    case "voyage-termination":
      return "the end of the voyage";
    case "cruise-tour-termination":
      return "the end of the cruise tour";
  }
}

function timingLabel(timing: Timing): string {
  return `${timing.value} ${unitWord(timing.unit, timing.value)} after ${anchorPhrase(timing.anchor)}`;
}

export function dateForAnchor(
  anchor: Anchor,
  dates: RuleInputDates,
): string {
  switch (anchor) {
    case "incident":
    case "claim-arose":
    case "cause-arose": {
      if (!dates.incidentDate) {
        throw new Error(`Missing incidentDate for anchor ${anchor}`);
      }
      return dates.incidentDate;
    }
    default: {
      if (!dates.cruiseEndDate) {
        throw new Error(`Missing cruiseEndDate for anchor ${anchor}`);
      }
      return dates.cruiseEndDate;
    }
  }
}

export function computeTiming(
  startDate: string,
  timing: Timing,
): string {
  if (!isValidIsoDate(startDate)) {
    throw new Error(`Invalid ISO date: ${startDate}`);
  }
  return addByUnit(startDate, timing.unit, timing.value);
}

function computeField(
  timing: Timing | null,
  dates: RuleInputDates,
): DeadlineField {
  if (!timing) {
    return { date: null, label: NOT_EXTRACTED_LABEL };
  }
  const start = dateForAnchor(timing.anchor, dates);
  return {
    date: computeTiming(start, timing),
    label: timingLabel(timing),
  };
}

export function computeRule(rule: Rule, dates: RuleInputDates): ComputedRule {
  const notice = computeField(rule.notice, dates);
  const suit = computeField(rule.suit, dates);
  const bothMissing = notice.date === null && suit.date === null;
  return {
    notice,
    suit,
    serviceDays: rule.serviceDays,
    status: bothMissing ? "not-extracted" : "computed",
  };
}

/** Whole UTC calendar days from today to date. Negative when date is in the past. */
export function daysFromToday(date: string, today: string): number {
  const target = parseIsoDate(date).getTime();
  const base = parseIsoDate(today).getTime();
  return Math.round((target - base) / 86_400_000);
}
