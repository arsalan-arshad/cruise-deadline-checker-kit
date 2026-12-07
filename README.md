# Cruise Claim Deadline Checker: starter kit

A ready-to-drop folder for building a free, US-wide "cruise claim deadline checker" in Cursor. Built 2026-12-07 from contract text read that day. Research snapshot, not legal advice, and not attorney-reviewed.

## Start here

1. Read `docs/BUILD_STEPS.md`. Do Step 0 in a terminal: create the Next.js app, copy this kit's contents (including the hidden `.cursor` and `.github` folders) into it, commit, open in Cursor.
2. In Cursor, paste the prompts from `BUILD_STEPS.md` one at a time, in order. The agent reads `AGENTS.md` and `.cursor/rules/project.mdc` automatically.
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
docs/SEO.md                       Page plan, keyword hypotheses, JSON-LD
docs/BUILD_STEPS.md               Ordered prompts for Cursor
docs/LAUNCH.md                    Where to share it, what to post, rules to respect, outreach email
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

## Commands (after the app is scaffolded)

```
node scripts/validate-data.mjs     # data check
node scripts/contract-watch.mjs    # run the watcher locally (writes data/snapshots/report.md)
npm run lint && npm run typecheck && npm test && npm run build
```
