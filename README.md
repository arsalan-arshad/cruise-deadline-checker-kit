# Cruise Claim Deadline Checker

Free, US-wide static Next.js app that shows written-notice and suit-filing deadlines from cruise ticket contracts. Research snapshot, not legal advice, and not attorney-reviewed.

Status: **BUILD_STEPS 0–10** are in the repo (static export app, SEO, a11y/privacy pass, contract watcher docs). Continue from Step 11 in `docs/BUILD_STEPS.md` only if you need a second host; Railway is already the primary deploy path.

## Start here

1. Read `AGENTS.md`, `docs/PRD.md`, and `docs/BUILD_STEPS.md`.
2. In Cursor, paste remaining prompts from `BUILD_STEPS.md` one at a time. The agent reads `AGENTS.md` and `.cursor/rules/project.mdc` automatically.
3. Before launch, finish the "Before you launch" list below.
4. Use `docs/LAUNCH.md` for where to share it. Nothing in this kit posts or emails anything.

## What is in the box

```
AGENTS.md                         Rules for Cursor's agent (stack, privacy, wording, data rules)
.cursor/rules/project.mdc         The key rules, always on
.github/workflows/contract-watch.yml   Weekly contract change detection (opens issues, never edits data)
data/cruise-lines.json            The rules: 10 lines, clause quotes, URLs, versions, verification status, flags
data/schema/cruise-lines.schema.json   JSON Schema for editors
data/changelog.json               History of data changes
data/snapshots/                   Baseline digests of 8 contracts (taken 2026-12-07) for the watcher
scripts/validate-data.mjs         Data validator (no dependencies)
scripts/contract-watch.mjs        Fetch, digest, hash, compare (Node 20+, pdftotext for PDFs)
outreach/cruise-firms-26.csv      26 verified claimant-side cruise firms with public contact details and sources
docs/PRD.md                       Users, screens, flows, acceptance criteria
docs/DATA.md                      Schema, date math, test vectors
docs/LEGAL.md                     Disclaimer copy, Florida Bar guardrails, what not to monetize
docs/MONITORING.md                How the watcher works and the review procedure
docs/PRIVACY_A11Y.md              Manual DevTools privacy + a11y checklist
docs/SEO.md                       Page plan, keyword hypotheses, JSON-LD
docs/BUILD_STEPS.md               Ordered prompts for Cursor
docs/LAUNCH.md                    Where to share it, what to post, rules to respect, outreach email
docs/RAILWAY.md                   Railway static hosting notes
```

## Data status on 2026-12-07

| Line | Status | Open flag |
|---|---|---|
| Carnival | verified-undated | No version date shown on the page |
| Royal Caribbean | verified | Version shown only as code R(US)OCT2026 |
| Celebrity | verified-undated | PDF is undated; code COA110818 may be an old edition. Re-verify |
| NCL | verified | None blocking |
| MSC | unverified-secondary | Not read in MSC's own text (401 to scripts). Check in a browser |
| Princess | verified-partial | U.S. URL redirects to the international page |
| Holland America | verified | Forum is Seattle; some law-firm pages disagree |
| Disney | verified-undated | "Version #16", no date |
| Virgin Voyages | verified | Needs a browser or manual check for monitoring |
| Viking | verified | Current contract names Basel; an older edition still online names Los Angeles |

## Before you launch

- A licensed maritime attorney checks the rules table and the disclaimer, in writing.
- Read MSC's contract in a browser; only then change its status (and tell the agent you did).
- Re-check the Celebrity and Carnival version dates, and Princess's U.S. text.
- Run the contract watcher once via GitHub Actions (Settings → Actions → Workflow permissions: read and write).
- Get a Florida ethics lawyer's view before any lead passes to a lawyer or any lawyer pays anything.

## Hosting

Deploy the static export on **Railway** (`Dockerfile` + `railway.toml`). See `docs/RAILWAY.md`. Do not add another host unless the owner asks. Deploy needs a Railway API token; never commit it.

## Contract watcher

The weekly GitHub Action (`.github/workflows/contract-watch.yml`) and `scripts/contract-watch.mjs` detect ticket-contract page changes. They **never** edit `data/cruise-lines.json`. Full design: `docs/MONITORING.md`.

Confirmed workflow behaviour (do not change lightly):

1. Runs `node scripts/validate-data.mjs` first.
2. Fetches curl-mode contracts, updates digests under `data/snapshots/`, never the rules JSON.
3. Permissions: `contents: write` (snapshot branch), `issues: write` (review issues), `pull-requests: write` (snapshot PR), and `actions: write` (dispatch `ci.yml` on the snapshot branch). Does not push to `main`.
4. Opens or updates a snapshot pull request on `contract-watch/snapshots`, dispatches `validate` on that snapshot SHA, then still opens a `contract-change` issue when something needs a human; monthly `manual-check` for MSC and Virgin Voyages.

### Run locally

```
npm run watch
# same as: node scripts/contract-watch.mjs
```

Needs Node 20+ and `pdftotext` (poppler) for PDF sources. Writes `data/snapshots/report.md` (and may refresh snapshot text/hashes). Review the report; do not commit snapshot churn unless you intend a baseline refresh.

### Review procedure when an issue opens

Copied from `docs/MONITORING.md`:

1. Open the contract in a browser. Read the notice, suit, service and forum clauses.
2. If nothing relevant changed (typo, formatting): note it in the issue and close it.
3. If a rule changed: edit `data/cruise-lines.json` (see `docs/DATA.md` section 5), set `verifiedAt` to today, update `versionLabel`/`versionDate`, run `node scripts/validate-data.mjs`, add a `data/changelog.json` entry, deploy.
4. Until the human has updated the data, the site should show a banner "This contract may have changed; verify with the source." Use a flag with code `CHANGE_DETECTED` set by hand when you open the issue.
5. Post the change on the site's change-log page. Contract changes are good content and good backlinks (see `docs/SEO.md`).

### Turn on GitHub Actions

1. Settings → Actions → General → Workflow permissions: **Read and write permissions**, and **Allow GitHub Actions to create and approve pull requests**.
2. Actions → contract-watch → **Run workflow** once to confirm it passes (baselines already exist, so expect no issue on a quiet first run).

## Privacy and accessibility

Incident date and claim type stay in browser memory only. See `docs/PRIVACY_A11Y.md` for the manual DevTools checklist and a11y notes. Automated guards: `src/lib/privacy.test.ts`, `src/components/Checker.test.tsx`.

## Commands

```
node scripts/validate-data.mjs     # data check
npm run watch                      # contract watcher locally
npm run lint && npm run typecheck && npm test && npm run build
```
