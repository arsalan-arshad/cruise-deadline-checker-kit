# DATA.md: schema and date rules

Source of truth: `data/cruise-lines.json`. Validator: `node scripts/validate-data.mjs`. JSON Schema (for editors): `data/schema/cruise-lines.schema.json`. History of edits: `data/changelog.json`.

## 1. File shape

```jsonc
{
  "schemaVersion": 1,
  "meta": { ... },       // dataVersion, lastFullReview, attorneyReviewed, units, anchors, status legend
  "lines": [ Line, ... ] // one per cruise line
}
```

### Line

| Field | Type | Meaning |
|---|---|---|
| `id` | string | Stable key, kebab-case. Never change after launch. |
| `name` | string | Display name. |
| `slug` | string | URL slug for the SEO page. |
| `carrier` | string | Legal carrier or entity named in the contract (as best the contract states). |
| `verificationStatus` | enum | `verified`, `verified-undated`, `verified-partial`, `unverified-secondary` (see section 3). |
| `source` | Source | Where the contract lives and which version we read. |
| `secondarySources` | array (optional) | Only for `unverified-secondary` lines: law-firm or other pages the numbers came from. |
| `flags` | Flag[] | Warnings and notes shown to users and reviewers. |
| `rules` | `{ injury: Rule, other: Rule \| null }` | The two claim paths. |

### Source

| Field | Meaning |
|---|---|
| `title` | Name of the document. |
| `url` | Canonical https link to the contract. This is what the user is sent to. |
| `pdfUrl` | PDF link if the contract is a PDF, else null. |
| `versionLabel` | The version exactly as shown by the carrier ("Version #16", "February 2026", "R(US)OCT2026") or a plain statement ("No version date shown"). |
| `versionDate` | ISO `YYYY-MM-DD` only if the carrier shows a date. Otherwise null. Never guess. |
| `verifiedAt` | ISO date a human last read the clause in the carrier's own text. Null only for `unverified-secondary`. |
| `fetchMode` | `curl` (plain HTTP works; the watcher can fetch it), `browser` (needs a real browser), `manual` (blocked; check by hand). |
| `contentHint` | Free text for the next person editing this entry. |
| `watch` | Optional `{ startMarker, endMarker }` to restrict the watcher to the contract part of a page. |

### Rule (injury or other)

| Field | Meaning |
|---|---|
| `scope` | Short label of what claims the rule covers (null for injury). |
| `notice` | Timing object or null. Written notice to the carrier. |
| `suit` | Timing object or null. Deadline to file suit (or to commence arbitration where the clause says so). |
| `serviceDays` | Integer days after filing within which the defendant must be served, or null if not stated. |
| `resolution` | `court`, `arbitration`, `court-or-arbitration`, or `unknown`. |
| `forum` | `{ summary, courts[], fallback, conditions }`. `courts` is a short list for display. `summary` is the human sentence. |
| `clauseRef` | Section or clause number of the time limits (for example "Clause 14(a)"). |
| `quote` | The verbatim clause text (whitespace normalised). Null only where the numbers are null or the line is secondary-only. |
| `forumClauseRef`, `forumQuote` | Same for the forum clause. May contain `[...]` where trimmed. |
| `notes` | Extra facts shown under the result. |

### Timing object

```json
{ "unit": "days" | "months" | "years", "value": 185, "anchor": "incident", "delivery": "optional text: where or how to deliver" }
```

`anchor` says which date the clock runs from. Values are listed in `meta.anchors`: `incident`, `disembarkation`, `cruise-termination`, `scheduled-termination`, `claim-arose`, `cause-arose`, `voyage-termination`, `cruise-tour-termination`. The UI asks for the incident date when the anchor is `incident` or `claim-arose` or `cause-arose`, and for the "last day of your cruise" otherwise.

### Flag

```json
{
  "code": "VERSION_UNDATED",
  "severity": "info" | "warn" | "block",
  "message": "internal note for editors / reviewers",
  "publicMessage": "plain English shown to visitors"
}
```

The site renders only `publicMessage`. Keep `message` for internal use (watcher notes, hashes, re-verify reminders). Never put hash, watcher, curl, fetch, re-verify, or launch wording in `publicMessage`.

`block` means the numbers are not confirmed; the UI must label results "not confirmed in the contract". `warn` shows a visible warning. `info` shows as a small note.

## 2. Date math (hand-written, in `src/lib/deadlines.ts`)

Inputs and outputs are `YYYY-MM-DD` strings. Use `Date.UTC`; never local time.

- `addDays(date, n)`: plain days. `2026-07-01 + 185 days = 2027-01-02`.
- `addMonths(date, n)`: calendar months, same day of month; if the target month is shorter, use its last day. `2026-08-31 + 6 months = 2027-02-28`.
- `addYears(date, n)`: `addMonths(date, 12 * n)`. `2028-02-29 + 1 year = 2029-02-28`.
- The result is the last day shown to the user ("no later than"). Do not subtract a safety day silently; the UI text says to treat the date as the last possible day and to act earlier.
- Service window: `suitDeadline` is a filing date; the service deadline depends on the filing date, so show only the number of days ("served within 120 days after filing"), never a date.

### Test vectors (Vitest must contain these)

| Case | Rule | Input | Expected |
|---|---|---|---|
| T1 | 185 days | 2026-07-01 | 2027-01-02 |
| T2 | 185 days | 2026-08-31 | 2027-03-04 |
| T3 | 185 days | 2026-12-07 | 2027-06-10 |
| T4 | 185 days | 2028-02-29 | 2028-09-01 |
| T5 | 6 months | 2026-08-31 | 2027-02-28 |
| T6 | 6 months | 2027-08-31 | 2028-02-29 |
| T7 | 6 months | 2026-12-07 | 2027-06-07 |
| T8 | 6 months | 2026-01-31 | 2026-07-31 |
| T9 | 1 year | 2028-02-29 | 2029-02-28 |
| T10 | 1 year | 2026-12-07 | 2027-12-07 |
| T11 | 30 days | 2026-12-07 | 2027-01-06 |

Also test: every line and both claim types produce either a date or an explicit "not extracted" state; no `NaN`; past dates still render (with the "has passed according to the contract text" copy).

## 3. Verification statuses

| Status | Meaning | UI requirement |
|---|---|---|
| `verified` | Clause read in the carrier's own text; version date known (or only the carrier's own version code, with a flag). | Normal result, version and verified date shown. |
| `verified-undated` | Clause read, but the carrier shows no version date. | Warning: "The cruise line does not show when this version was published." |
| `verified-partial` | Clause read, but the applicable (for example U.S.) text is not separately confirmed. | Warning from the flag. |
| `unverified-secondary` | Not read in the carrier's own contract. | "Not confirmed in the contract" label, `block` flag shown, no claim that the clause is quoted. |

## 4. Current data snapshot (2026-12-07)

| Line | Status | Notice | Suit | Service | Forum |
|---|---|---|---|---|---|
| Carnival | verified-undated | 185 days | 1 yr | 120 days | S.D. Fla. (Miami) |
| Royal Caribbean | verified | 6 months | 1 yr | 120 days | S.D. Fla. (Miami-Dade) |
| Celebrity | verified-undated | 6 months | 1 yr | 120 days | S.D. Fla. (Miami-Dade) |
| NCL | verified | 185 days | 1 yr | not stated | S.D. Fla. (Miami) |
| MSC | unverified-secondary | 185 days | 1 yr | not verified | S.D. Fla. if U.S. port; Naples otherwise |
| Princess | verified-partial | 6 months | 1 yr | 90 days | S.D. Fla. (Miami) |
| Holland America | verified | 6 months | 1 yr | 90 days | W.D. Wash. (Seattle) |
| Disney | verified-undated | 6 months | 1 yr | 120 days | Brevard County FL court or M.D. Fla. (Orlando) |
| Virgin Voyages | verified | 6 months | 1 yr | 120 days | S.D. Fla. (Miami) |
| Viking | verified | 6 months | 1 yr | 120 days | Basel-Stadt civil court (Switzerland) |

Federal floor: 46 U.S.C. § 30526 (ocean-going vessels, not less than 6 months for notice or 1 year for suit). General maritime default limitation is 3 years (46 U.S.C. § 30106), which the contracts shorten for injury claims. Forum clauses are generally enforced under Carnival Corp. v. Shute, 499 U.S. 585 (1991). These are background facts, not claims about any specific passenger's case.

## 5. How to change data safely

1. Open the carrier's contract in a browser and find the clause. Copy the verbatim text.
2. Edit `data/cruise-lines.json`: quote, numbers, `clauseRef`, version fields, `verifiedAt` (today), flags.
3. Run `node scripts/validate-data.mjs`.
4. Add an entry to `data/changelog.json` (date, line id, what changed, source URL, who verified).
5. Run tests and build; deploy.
6. If this changes a deadline a visitor could have relied on, say so in the changelog entry text.

The agent may propose edits only when given the clause text and URL in the prompt, and must keep the quote verbatim.
