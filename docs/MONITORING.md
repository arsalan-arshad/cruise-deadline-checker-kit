# MONITORING.md: keeping contract data current

Cruise lines change ticket contracts without notice (Virgin's contract says it may change terms "with or without notice"; Viking's forum moved from Los Angeles in its April 2021 edition to Basel in its November 2026 edition). A deadline checker with stale data is worse than none. This document specifies the watcher that is already in the kit: `scripts/contract-watch.mjs` and `.github/workflows/contract-watch.yml`.

## Principles

1. Detect, never auto-edit. The watcher updates snapshots and opens an issue. A human reads the clause and edits `data/cruise-lines.json`.
2. Hash the meaning, not the page. Pages contain dates, cookie banners and nav. The script extracts only sentences about notice, suit, forum, arbitration, service and time limits ("digest") and hashes that.
3. Keep evidence. Every digest is committed as `data/snapshots/{id}.txt`, so a change shows as a readable git diff and the issue body.
4. Fail loudly but not noisily. A fetch problem opens an issue only after two failures in a row.
5. Be polite. One request per contract per week, identifiable user agent, no parallel hammering.

## What the watcher does each Monday (06:17 UTC)

1. Validates `data/cruise-lines.json`.
2. For every line with `source.fetchMode: "curl"`: fetches `source.url` (follows redirects; PDFs go through `pdftotext`), optionally slices the contract region with `source.watch.startMarker/endMarker` (Carnival uses this because its page also carries privacy notices), extracts the digest, computes SHA-256 and compares with `data/snapshots/hashes.json`.
3. First run for a line records a baseline. The kit ships with a baseline taken on 2026-12-07 for eight lines.
4. If the hash differs: the line is listed under "Changed" in `data/snapshots/report.md` with a diff of removed and added sentences and a review checklist.
5. If a fetch fails (HTTP error, bot-check page, or a digest under 500 characters): the failure counter increments; at two consecutive failures it is added to the report.
6. Lines with `fetchMode` `browser` or `manual` are skipped and listed. On the first Monday of each month the workflow opens a "Manual contract check due" issue for them (today: MSC and Virgin Voyages).
7. Pushes refreshed snapshots to the `contract-watch/snapshots` branch and opens or updates a pull request into `main`. It does not push to `main` (Protect main requires a pull request and the `validate` check). Because a pull request opened with `GITHUB_TOKEN` does not start `pull_request` CI, the watcher then dispatches `.github/workflows/ci.yml` on `contract-watch/snapshots` so `validate` still runs on that snapshot SHA. It still opens a GitHub issue labelled `contract-change` when there is something to review, even if that snapshot pull request is used. The issue steps run if a later snapshot step fails.

## Coverage on 2026-12-07 (tested with a local run)

| Line | Mode | Notes |
|---|---|---|
| Carnival | curl, sliced | 14(a)-(d) region only |
| Royal Caribbean | curl | page holds international and U.S. clauses |
| Celebrity | curl (PDF) | PDF has no date; also watch https://www.celebritycruises.com/guest-terms/united-states/ by hand quarterly |
| NCL | curl (PDF) | filename carries the month; also check https://www.ncl.com/cruise-preparation/downloads/docs ("Guest Ticket Contract, last updated ...") |
| MSC | manual | msccruisesusa.com returned 401 to plain requests; use a browser |
| Princess | curl | the U.S. URL redirected to en-int |
| Holland America | curl | |
| Disney | curl | use the /united-states/ URL |
| Virgin Voyages | browser | the clause text is not in the plain HTML; use Playwright or a manual read |
| Viking | curl | current edition at /passengerticketcontract; the old April 2021 PDF is still hosted elsewhere, never use it |

## Review procedure when an issue opens

1. Open the contract in a browser. Read the notice, suit, service and forum clauses.
2. If nothing relevant changed (typo, formatting): note it in the issue and close it.
3. If a rule changed: edit `data/cruise-lines.json` (see `docs/DATA.md` section 5), set `verifiedAt` to today, update `versionLabel`/`versionDate`, run `node scripts/validate-data.mjs`, add a `data/changelog.json` entry, deploy.
4. Until the human has updated the data, the site should show a banner "This contract may have changed; verify with the source." Use a flag with code `CHANGE_DETECTED` set by hand when you open the issue.
5. Post the change on the site's change-log page. Contract changes are good content and good backlinks (see `docs/SEO.md`).

## Setup steps

1. Push the repo to GitHub (private is fine). Actions must be enabled.
2. Settings → Actions → General → Workflow permissions: "Read and write permissions", and "Allow GitHub Actions to create and approve pull requests". The watcher needs `contents: write`, `issues: write`, and `pull-requests: write`. Do not bypass Protect main for the bot.
3. Run the workflow once with "Run workflow" (workflow_dispatch) to confirm it passes. Expect no issue on the first run because baselines already exist.
4. Optional: add a GitHub notification or an email routing rule for issues labelled `contract-change`.
5. Test: edit one hash in `data/snapshots/hashes.json` locally, run `node scripts/contract-watch.mjs`, and confirm the line shows as "Changed" in `data/snapshots/report.md`.

## Known limits (be honest about these)

- Pages that load text with JavaScript or sit behind bot protection look empty to curl. The 500-character digest floor catches this and reports a failure instead of a false "unchanged".
- A carrier can change the PDF filename. The watcher then reports a 404 failure; find the new link and edit `source.url`.
- The digest is sentence-based. A change in a sentence that does not match the keywords will be missed. Quarterly, read one contract end to end.
- PDFs depend on `pdftotext` layout; whitespace changes are normalised, but a re-typeset PDF can still cause a false positive. That costs a minute to dismiss.
- No tool replaces a lawyer checking the table.

## Optional upgrades (not in the MVP)

- Playwright job for MSC and Virgin (real browser, then the same digest and hash).
- Save each changed page to the Internet Archive's Save Page Now, and store the archive URL in the changelog.
- A paid page-monitoring service as a second opinion (for example Visualping-style tools) if the free workflow misses something.
- Email the owner directly on `contract-change` issues through a GitHub Action.
