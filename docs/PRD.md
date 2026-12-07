# PRD: Cruise Claim Deadline Checker (MVP)

Status: draft for build. Date: 2026-12-07. Owner: Arsalan.

## 1. Goal

A free page that turns "cruise line + incident date + claim type" into the contract's notice deadline, suit deadline, service window and required court, with the clause quoted and linked. It is a demand test: does anyone use it, do lawyers care, will anyone sign up for change alerts? It is not legal advice and not a lead funnel.

Success signals after four to six weeks (proposed thresholds, the owner's assumptions, not research findings):
- 500 or more checker uses a month, or
- 50 or more email sign-ups for contract-change alerts, or
- 3 or more maritime lawyers say in writing they would pay for a multi-matter tracker.

## 2. Users

| User | Situation | Needs | Risk to design for |
|---|---|---|---|
| Injured or ill cruise passenger (US-wide) | Hurt or sick on a cruise, searching "how long do I have to sue a cruise line" | A plain-language answer with a date, from the ticket contract, fast, on a phone | Mistaking the page for advice; misreading the date; using the wrong contract |
| Personal-injury lawyer or paralegal | Intake call about a cruise injury, wants the clause now | The clause, the numbers, the forum, the version and its date, a link to the source | Distrust of anything without citations; wrong-version errors |
| Maritime lawyer (reviewer, not a daily user) | Asked to review the rules table | Clause quotes and sources they can check in minutes | Errors in forum or numbers |

## 3. Scope

In MVP: ten cruise lines (Carnival, Royal Caribbean, Celebrity, NCL, MSC, Princess, Holland America, Disney, Virgin Voyages, Viking), two claim types (injury, illness or death; other claims), static pages, disclaimer, version and verification display, SEO pages.

Out of scope for MVP: accounts, saving matters, uploading tickets, describing the incident, lawyer directory or referral, lead forms, payments, non-US passengers and non-US forums beyond the contract text, crew claims, shore-excursion operators, languages other than English, push or SMS reminders.

## 4. Screens

### S1. Home / Checker (`/`)
- Heading, one sentence of what it does, the disclaimer line.
- Form: Cruise line (select, 10 lines); Claim type (radio: "Injury, illness or death" / "Something else (lost luggage, refund, service, discrimination, etc.)"); Incident date (date input; max today; helper: "The date of the injury or event. For non-injury claims some contracts count from the end of the cruise, you will be asked for that date instead."); Button "Show deadlines".
- When the contract counts from disembarkation or cruise end (non-injury claims for some lines), show the field label "Last day of your cruise" instead of "Incident date".
- Optional (collapsed): "When did you book?" and "Where do you live?" with helper "Older bookings can be governed by an older contract. This page shows the current one." Values are not stored and do not change the result in MVP; they only add a warning line when booking date is before the contract's version date.
- Below the form: short "How this works" (3 bullets) and links to all ten line pages.

### S2. Result (inline on S1 and printed on `/[line]/` pages after input)
Shows, in this order:
1. Line name and claim type.
2. Notice card: "Written notice deadline: {date}" + "{N days|months} after {anchor}". Delivery address or email when the clause gives one. Countdown text ("{n} days from today" or "This date has passed according to the contract text") with no legal conclusion.
3. Suit card: "Lawsuit must be filed by: {date}" + "{1 year} after {anchor}". If service days exist: "and the defendant served within {n} days after filing".
4. Forum card: required court(s) and fallback court, plus any conditions (for example "Mississippi River cruises: E.D. Louisiana").
5. Clause block: reference ("Clause 14(a)") + the verbatim quote in a block quote, with "Read the full contract" link to the source URL.
6. Version block: "Contract version: {versionLabel}. Version date: {versionDate or 'not shown by the cruise line'}. We last verified: {verifiedAt}."
7. Warning block, from the line's `flags` with severity `warn` or `block`, and always for any status other than `verified`.
8. Disclaimer component (mandatory).
9. "Copy summary" and "Print" buttons (text only; no date in the URL).

Other-claim results with `resolution` = arbitration show the arbitration notice instead of a court, and say "deadlines for this claim type were not extracted" when `notice` or `suit` is null.

### S3. Cruise-line page (`/{slug}/`, ten pages)
Static page per line: what the contract says (notice, suit, service, forum), the quoted clause, version and verified date, flags, a small embedded checker pre-set to that line, FAQs, links to the source contract and to the explainer pages. See `SEO.md`.

### S4. Explainers (`/guides/{slug}/`)
Three pages: why six months and one year instead of three years; what a forum selection clause is (Carnival v. Shute, 499 U.S. 585 (1991)); how a written notice is usually sent (no template in MVP; link to nothing that gives legal advice).

### S5. About and sources (`/about/`)
Who built it, how rules are collected, the verification statuses, the list of all contracts with links, the change log (`data/changelog.json`), "not reviewed by an attorney" notice while `meta.attorneyReviewed` is false, corrections contact.

### S6. Legal (`/legal/`)
Full disclaimer, privacy statement (no incident data stored), terms.

### S7. Alerts sign-up (phase 1.5, only after the owner asks)
One email field and a line selector: "Email me if this cruise line's contract changes." No incident date. Static-host friendly provider (for example a hosted form service). Not part of the first release.

## 5. User flows

F1. Passenger: Home → choose line → claim type → date → Show deadlines → read dates, clause, warnings → open source contract → leave. Never asked for a name or email.

F2. Lawyer: Search engine → `/carnival-cruise-injury-deadline/` → quote and version visible without input → enter date → copy summary → open source.

F3. Past date: Same as F1, result shows "This date has passed according to the contract text." plus the standard disclaimer; no other advice.

F4. Unverified line (MSC): Result shows dates labelled "not confirmed in the contract", a prominent warning, and a link to the contract; the copy button text includes the warning.

F5. Old booking: user expands "When did you book?", enters a date before `versionDate` (or any date when `versionDate` is null) → extra line: "This contract version may not be the one that applies to your booking."

## 6. Acceptance criteria

Functional
- AC1. All ten lines appear in the selector and have a static page generated from the JSON.
- AC2. For each verified rule, the displayed notice and suit dates equal the arithmetic in `docs/DATA.md`, checked by Vitest for every line and both claim types.
- AC3. Date math passes all test vectors in `docs/DATA.md` (month-end clamp, leap years, 185 days, 1 year).
- AC4. Notice and suit dates are never computed on the server or at build time from user input; there is no server.
- AC5. The incident date appears nowhere in the URL, storage, cookies or network requests (verified in a Playwright or manual network check).
- AC6. Every result renders the disclaimer, the version block and a source link. A test renders each line and both claim types and asserts presence.
- AC7. A line with status other than `verified` always shows a warning block. MSC always shows "not confirmed in the contract".
- AC8. A rule with null notice or suit displays "not extracted, check your ticket contract" and no date.
- AC9. Dates in the past never produce the forbidden phrases (see AGENTS.md rule 5); a test greps `src/`.
- AC10. `node scripts/validate-data.mjs` passes in CI before build.

Quality
- AC11. Lighthouse (mobile): Performance 95+, Accessibility 100, SEO 100, Best Practices 95+ on `/` and one line page.
- AC12. Works with JavaScript disabled for the static line pages (clause, numbers, forum, version visible); only the date calculation needs JS.
- AC13. Keyboard-only use works; all inputs have labels; contrast meets WCAG AA.
- AC14. No third-party requests on page load.

Content
- AC15. `/about/` shows `attorneyReviewed: false` as "Not yet reviewed by an attorney" and lists all source URLs and versions.
- AC16. `sitemap.xml`, `robots.txt`, canonical tags and per-page metadata exist; JSON-LD validates (see `SEO.md`).

## 7. Non-goals and risks

- Wrong date risk: the page may show the wrong rule if a contract changed, if the passenger's booking is governed by an older edition, or if the cruise has a different contract (charter or resale, UK/EEA residence). Mitigation: version display, flags, change watcher, disclaimers, attorney review before promoting.
- No promise of legal accuracy in marketing copy.
