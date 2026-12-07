"use client";

import { useMemo, useState } from "react";
import { Result } from "@/components/Result";
import { getLines } from "@/lib/data";
import { computeRule, isValidIsoDate, type ComputedRule } from "@/lib/deadlines";
import {
  bookingVersionWarning,
  dateFieldLabel,
  primaryAnchorForRule,
  todayLocalIso,
} from "@/lib/format";
import type { Line } from "@/lib/types";

export type CheckerProps = {
  /** Optional pre-selected line id for cruise-line pages. */
  lineId?: string;
};

type ClaimType = "injury" | "other";

type Submitted = {
  line: Line;
  claimType: ClaimType;
  computed: ComputedRule | null;
  ruleMissing: boolean;
  bookingWarning: string | null;
  today: string;
};

export function Checker({ lineId }: CheckerProps) {
  const lines = useMemo(() => getLines(), []);
  const initialLineId = lineId ?? lines[0]?.id ?? "";
  const [selectedLineId, setSelectedLineId] = useState(initialLineId);
  const [claimType, setClaimType] = useState<ClaimType>("injury");
  const [eventDate, setEventDate] = useState("");
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingDate, setBookingDate] = useState("");
  const [submitted, setSubmitted] = useState<Submitted | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const selectedLine =
    lines.find((line) => line.id === selectedLineId) ?? lines[0];
  const activeRule =
    selectedLine == null
      ? null
      : claimType === "injury"
        ? selectedLine.rules.injury
        : selectedLine.rules.other;
  const anchor = activeRule ? primaryAnchorForRule(activeRule) : null;
  const today = todayLocalIso();

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    if (!selectedLine) {
      setFormError("Choose a cruise line.");
      return;
    }
    if (!eventDate || !isValidIsoDate(eventDate)) {
      setFormError("Enter a valid date.");
      return;
    }
    if (eventDate > today) {
      setFormError("The date cannot be after today.");
      return;
    }

    const rule =
      claimType === "injury"
        ? selectedLine.rules.injury
        : selectedLine.rules.other;

    if (!rule) {
      setSubmitted({
        line: selectedLine,
        claimType,
        computed: null,
        ruleMissing: true,
        bookingWarning: bookingVersionWarning(
          bookingDate,
          selectedLine.source.versionDate,
        ),
        today,
      });
      return;
    }

    // Single date field (PRD): use the entered date for whichever anchors the rule uses.
    // Incident date / claim type stay in React state only — never URL, storage, or network.
    const computed = computeRule(rule, {
      incidentDate: eventDate,
      cruiseEndDate: eventDate,
    });

    setSubmitted({
      line: selectedLine,
      claimType,
      computed,
      ruleMissing: false,
      bookingWarning: bookingVersionWarning(
        bookingDate,
        selectedLine.source.versionDate,
      ),
      today,
    });
  }

  return (
    <div className="flex w-full flex-col gap-8">
      <noscript>
        <p className="rounded-md border border-slate-300 bg-slate-50 p-3 text-sm text-slate-800">
          The date calculator needs JavaScript in your browser. Cruise-line
          pages above still show the contract text without it.
        </p>
      </noscript>
      {/*
        method="post" so a no-JS submit never puts the incident date or claim
        type into the URL query string (HTML forms default to GET).
      */}
      <form
        className="flex flex-col gap-5"
        onSubmit={onSubmit}
        method="post"
        action="#"
        autoComplete="off"
        noValidate
      >
        <div className="flex flex-col gap-2">
          <label htmlFor="cruise-line" className="text-sm font-medium text-slate-900">
            Cruise line
          </label>
          <select
            id="cruise-line"
            name="cruise-line"
            className="rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-700"
            value={selectedLine?.id ?? ""}
            onChange={(e) => {
              setSelectedLineId(e.target.value);
              setSubmitted(null);
            }}
            required
          >
            {lines.map((line) => (
              <option key={line.id} value={line.id}>
                {line.name}
              </option>
            ))}
          </select>
        </div>

        <fieldset className="flex flex-col gap-2">
          <legend className="text-sm font-medium text-slate-900">Claim type</legend>
          <label className="flex items-start gap-2 text-sm text-slate-800">
            <input
              type="radio"
              name="claim-type"
              value="injury"
              checked={claimType === "injury"}
              onChange={() => {
                setClaimType("injury");
                setSubmitted(null);
              }}
            />
            <span>Injury, illness or death</span>
          </label>
          <label className="flex items-start gap-2 text-sm text-slate-800">
            <input
              type="radio"
              name="claim-type"
              value="other"
              checked={claimType === "other"}
              onChange={() => {
                setClaimType("other");
                setSubmitted(null);
              }}
            />
            <span>
              Something else (lost luggage, refund, service, discrimination,
              etc.)
            </span>
          </label>
        </fieldset>

        <div className="flex flex-col gap-2">
          <label htmlFor="event-date" className="text-sm font-medium text-slate-900">
            {dateFieldLabel(anchor)}
          </label>
          <input
            id="event-date"
            name="event-date"
            type="date"
            max={today}
            value={eventDate}
            aria-describedby="event-date-help"
            onChange={(e) => {
              setEventDate(e.target.value);
              setSubmitted(null);
            }}
            className="rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-700"
            required
          />
          <p id="event-date-help" className="text-xs text-slate-600">
            The date of the injury or event. For non-injury claims some contracts
            count from the end of the cruise; the label above changes when that
            applies.
          </p>
        </div>

        <div className="rounded-md border border-slate-200 p-3">
          <button
            type="button"
            className="text-sm font-medium text-slate-900 underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-700"
            aria-expanded={bookingOpen}
            aria-controls="booking-details"
            onClick={() => setBookingOpen((open) => !open)}
          >
            Booking details (optional)
          </button>
          {bookingOpen ? (
            <div id="booking-details" className="mt-3 flex flex-col gap-2">
              <label
                htmlFor="booking-date"
                className="text-sm font-medium text-slate-900"
              >
                When did you book?
              </label>
              <input
                id="booking-date"
                name="booking-date"
                type="date"
                max={today}
                value={bookingDate}
                aria-describedby="booking-date-help"
                onChange={(e) => {
                  setBookingDate(e.target.value);
                  setSubmitted(null);
                }}
                className="rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-700"
              />
              <p id="booking-date-help" className="text-xs text-slate-600">
                Older bookings can be governed by an older contract. This page
                shows the current one.
              </p>
            </div>
          ) : null}
        </div>

        {formError ? (
          <p className="text-sm text-red-800" role="alert">
            {formError}
          </p>
        ) : null}

        <button
          type="submit"
          className="inline-flex w-fit rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-700"
        >
          Show deadlines
        </button>
      </form>

      {submitted ? (
        <Result
          line={submitted.line}
          claimType={submitted.claimType}
          computed={submitted.computed}
          ruleMissing={submitted.ruleMissing}
          bookingWarning={submitted.bookingWarning}
          today={submitted.today}
        />
      ) : null}
    </div>
  );
}
