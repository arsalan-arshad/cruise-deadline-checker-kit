# AGENTS.md: Cruise Claim Deadline Checker

Instructions for Cursor's agent. Read this file and `docs/` before changing anything. If a request conflicts with a rule here, stop and say so instead of working around the rule.

## What this project is

A free, US-wide web page. A cruise passenger or a personal-injury lawyer picks a cruise line, a claim type (injury, illness or death; or another claim) and the incident date. The page shows:

- the written-notice deadline,
- the suit-filing deadline (and the service-of-process window when the contract states one),
- the court the contract requires,
- the exact clause, with a link to the cruise line's published ticket contract, the contract version and the date we last verified it.

It is a cheap demand test, not the business. Keep it small. Owner: Arsalan (solo developer). Planned home: a path on arsalandev.studio or its own domain.

## Stack (fixed; do not swap without asking)

- Next.js (App Router) + TypeScript (strict) + Tailwind CSS.
- Static export: `output: "export"` in `next.config.ts`. No server runtime, no API routes, no server actions, no middleware that needs a server.
- No database. No ORM. No auth. No cookies for tracking.
- Data lives in `data/cruise-lines.json` and is imported at build time.
- Tests: Vitest for the date math and the data validator. Playwright only for one smoke test, and only if asked.
- Package manager: npm.
- Hosting: any static host (Vercel, Cloudflare Pages, Netlify, GitHub Pages).
- Dependencies: keep to the minimum. Do not add `date-fns`, `moment` or similar: the date math is small, must be hand-written and tested (see `docs/DATA.md`). Ask before adding any runtime dependency.

## Hard rules (never break these)

### Privacy
1. Never store, log, send or persist the incident date, the chosen claim type, or anything about the user's injury. All calculation runs in the browser, in memory. No `localStorage`, `sessionStorage`, cookies, URL query strings or analytics events that carry the date.
2. The only thing that may be sent anywhere is an optional email address, entered on purpose, for "tell me when this contract changes". Do not build that form until asked, and when built it must not include the incident date.
3. Analytics, if any, must be cookieless and must not record inputs (page views and a count of "calculations run" only).

### Legal and wording
4. The disclaimer component must render on every result view and every cruise-line page. Copy lives in `docs/LEGAL.md` and in `src/content/disclaimer.ts`. A result without the disclaimer is a bug; tests must fail if it is missing. A test should also scan `src/` (not `docs/` or this file) and fail if any forbidden phrase from rule 5 appears.
5. Never output the phrases "time barred", "time-barred", "too late", "you still have time", "you have a case", "you do not have a case" or any similar legal conclusion, in code, copy, tests or generated content. State the contract text and the arithmetic only. For a date in the past, use: "This date has passed according to the contract text. Speak to a licensed maritime attorney promptly; some situations may change how deadlines apply."
6. Never give legal advice, never say what a person should do about a specific claim beyond "read your ticket contract and speak to a licensed maritime attorney quickly".
7. Do not imply the site is a law firm, a lawyer referral service, or endorsed by any bar. No "free case evaluation" buttons, no lead forms, no "find me a lawyer" flow in the MVP.
8. Do not add paid placement, lead selling, referral fees or percentage-of-recovery arrangements. See `docs/LEGAL.md`.

### Data
9. Never change deadline data without a source. Every rule must carry: the verbatim clause quote, the clause reference (section or clause number), the source URL, the contract version label, the version date if shown (or null), and `verifiedAt` (ISO date you or the owner read the clause). If you cannot supply all of them, do not edit the rule.
10. Never invent, round, "fix" or infer a number, forum, clause or date. If the quote and the numbers disagree, stop and report it.
11. Never delete a flag or upgrade `verificationStatus` without the owner confirming in the prompt that they re-read the contract. MSC is `unverified-secondary` and must stay that way until then.
12. Do not edit `data/cruise-lines.json` from the contract watcher or any automation. A human edits it after reading the contract. Changes require `node scripts/validate-data.mjs` to pass and a new entry in `data/changelog.json`.
13. Every result view shows: version label, version date (or "version date not shown by the cruise line"), verified date, and a link to the source. Results for any line whose status is not `verified` also show a visible warning built from the line's flags.
14. `verificationStatus: "unverified-secondary"` results must show the deadlines labelled "not confirmed in the contract" and must not present them as the contract's terms.

## Coding conventions

- TypeScript strict. No `any`. Prefer `type` aliases generated from the JSON shape in `src/lib/types.ts`; keep them in sync with `docs/DATA.md` and `data/schema/cruise-lines.schema.json`.
- App Router in `src/app`. Server components by default; client components only for the checker form and result (it needs the browser for date input). Mark them `"use client"` at the top and keep them small.
- Pure logic in `src/lib/` (no React): `deadlines.ts` (date math), `data.ts` (loading and lookup), `format.ts`. Pure functions, covered by Vitest.
- Date math: use plain `Date` in UTC with a `YYYY-MM-DD` string at the boundaries. Never use local time. Months are calendar months with clamp to the last day of a shorter month. See test vectors in `docs/DATA.md`. Do not use `moment`.
- Styling: Tailwind utility classes only. Mobile first. Accessible: labels on every input, visible focus, contrast AA, no information in colour alone. Results must be readable without JavaScript where possible (cruise-line pages are static HTML).
- Components: `src/components/` PascalCase files. One component per file. No default exports except Next route files.
- No client-side fetches to third parties. No third-party scripts, fonts or trackers loaded from a CDN.
- SEO pages: statically generated with `generateStaticParams` from `data/cruise-lines.json`; `generateMetadata` per page; JSON-LD from `docs/SEO.md`.
- Copy: plain US English, short sentences, 8th-grade reading level, no legalese beyond quoting the clause. No marketing claims ("most accurate", "never miss a deadline").
- Commits: small and conventional (`feat:`, `fix:`, `data:`, `docs:`). Data changes use the `data:` prefix and name the cruise line and clause.
- Before finishing a task run: `npm run lint`, `npm run typecheck`, `npm test`, `node scripts/validate-data.mjs`, `npm run build`. Report anything that failed. Do not mark work done on a failing check.

## Files you can rely on

| Path | Purpose |
|---|---|
| `docs/PRD.md` | Users, screens, flows, acceptance criteria |
| `docs/DATA.md` | Data schema, anchors and units, date-math spec and test vectors |
| `docs/LEGAL.md` | Disclaimer copy, Florida Bar guardrails, what not to monetize |
| `docs/MONITORING.md` | How contract changes are detected and handled |
| `docs/SEO.md` | Page plan, keyword hypotheses, schema markup |
| `docs/BUILD_STEPS.md` | Ordered prompts the owner pastes into Cursor |
| `docs/LAUNCH.md` | Distribution plan (owner only; the agent does not post anywhere) |
| `data/cruise-lines.json` | The rules (source of truth) |
| `scripts/validate-data.mjs` | Data validator |
| `scripts/contract-watch.mjs` + `.github/workflows/contract-watch.yml` | Weekly contract change detection |

## What the agent must not do

- Do not post, email, submit forms or contact anyone on the owner's behalf. `docs/LAUNCH.md` is a plan for the owner to execute.
- Do not scrape or call APIs that need credentials. Do not add secrets to the repo.
- Do not "improve" legal language. Disclaimer text is changed only when the owner pastes new text or a lawyer's edit.
- Do not remove the `attorneyReviewed` flag in the data meta; it must stay `false` until a licensed attorney has reviewed the rules table in writing, and the site must say "not reviewed by an attorney" while it is false.
