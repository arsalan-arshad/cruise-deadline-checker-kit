# BUILD_STEPS.md: paste-in prompts for Cursor, in order

How to use: do Step 0 in a terminal, open the folder in Cursor, then paste one prompt at a time into the Agent chat. After each step run the checks listed, commit, and only then move on. If the agent proposes anything that breaks a rule in `AGENTS.md`, stop it and say "re-read AGENTS.md".

Never let the agent edit deadline data (`data/cruise-lines.json`) except through Step 12, and never let it post, email or contact anyone.

## Step 0: set up the folder (terminal, not Cursor)

```bash
# 1. Create the app (Next.js App Router, TypeScript, Tailwind, src dir)
npx create-next-app@latest cruise-deadline-checker --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --no-turbopack
cd cruise-deadline-checker

# 2. Copy the kit INTO the app folder (the kit has no package.json, so nothing is overwritten except if you already made AGENTS.md)
cp -R /path/to/kit/. .

# 3. Git + first commit
git init 2>/dev/null; git add -A && git commit -m "chore: scaffold app and add starter kit"

# 4. Open in Cursor
cursor .
```

If you unzipped the kit somewhere else, copy its contents (including the hidden `.cursor` and `.github` folders) into the app folder.

Checks: `ls -a` shows `AGENTS.md`, `.cursor/rules/project.mdc`, `.github/workflows/contract-watch.yml`, `data/`, `docs/`, `scripts/`. `node scripts/validate-data.mjs` prints `✓ 10 lines valid`.

## Step 1: project config

```
Read AGENTS.md, .cursor/rules/project.mdc and docs/PRD.md first.

Configure the project for a static export with strict TypeScript:
1. next.config.ts: output "export", images unoptimized true, trailingSlash true.
2. tsconfig: strict true, noUncheckedIndexedAccess true.
3. package.json scripts: "typecheck": "tsc --noEmit", "test": "vitest run", "validate:data": "node scripts/validate-data.mjs", "prebuild": "npm run validate:data".
4. Install vitest as a dev dependency only. Add vitest.config.ts with the "@" alias.
5. Remove the default Next.js boilerplate page content, logos and CSS we do not need. Keep Tailwind working.
6. Add .gitignore entries for data/snapshots/report.json and data/snapshots/report.md.

Do not add any runtime dependency. Do not add analytics. When done run npm run lint, npm run typecheck, npm run build and tell me the results.
```

## Step 2: types and data loading

```
Create src/lib/types.ts with TypeScript types that match docs/DATA.md and data/cruise-lines.json exactly (Line, Source, Flag, Rule, Timing, Forum, VerificationStatus, Unit, Anchor, Resolution, Severity). Use string literal unions for enums. No `any`.

Create src/lib/data.ts that imports data/cruise-lines.json (enable resolveJsonModule if needed) and exports: getLines(), getLineBySlug(slug), getLineById(id), getMeta(). Cast through the types in one place only, and add a small runtime guard that throws at build time if the JSON has no lines.

Add a Vitest file src/lib/data.test.ts that checks: 10 lines; unique ids and slugs; every line has rules.injury; every non-"verified" line has at least one flag with severity warn or block; MSC is "unverified-secondary"; meta.attorneyReviewed is false.

Run lint, typecheck and tests. Do not modify data/cruise-lines.json.
```

## Step 3: date math (hand-written, tested)

```
Create src/lib/deadlines.ts with pure functions, using UTC and YYYY-MM-DD strings only (no moment, no date-fns, no local time):
- addDays(date, n), addMonths(date, n) (calendar months, clamp to the last day of a shorter month), addYears(date, n)
- computeTiming(startDate, timing) where timing is the Timing type from src/lib/types.ts (unit days|months|years)
- computeRule(rule, dates) returning { notice: {date|null, label}, suit: {date|null, label}, serviceDays, status } where a null notice or suit in the data yields date null and the label "Not extracted from the contract. Check your ticket contract."
- daysFromToday(date, today) for countdown text; today is passed in so tests are deterministic.
- parseIsoDate / isValidIsoDate with strict validation (reject 2026-02-30).

Create src/lib/deadlines.test.ts containing exactly the test vectors T1 to T11 in docs/DATA.md, plus: invalid dates rejected; every line in data/cruise-lines.json computes without NaN for both claim types using the anchor-appropriate start date; past dates still compute.

Do not add UI yet. Run lint, typecheck, tests and show me the test output.
```

## Step 4: disclaimer, wording and the forbidden-phrase test

```
Create src/content/disclaimer.ts exporting the exact strings from docs/LEGAL.md section 2: SHORT_DISCLAIMER, DATE_PASSED_LINE, FOOTER_DISCLAIMER (with the "Not yet reviewed by an attorney." sentence only while meta.attorneyReviewed is false), UNVERIFIED_LABEL, PRIVACY_STATEMENT. Copy the text verbatim; do not rewrite it.

Create src/components/Disclaimer.tsx (server component) that renders SHORT_DISCLAIMER in a clearly visible bordered box with role="note".

Create a Vitest test src/content/wording.test.ts that reads every file under src/ (not docs/, not AGENTS.md) and fails if any of these phrases appear (case-insensitive): "time barred", "time-barred", "too late", "you still have time", "you have a case", "you do not have a case", "you are entitled", "you should sue", "guaranteed", "most accurate", "never miss a deadline". The test file itself must build the phrase list from joined fragments so the test does not match itself.

Run lint, typecheck, tests.
```

## Step 5: the checker form and the result component

```
Build the checker (client components, minimal) following docs/PRD.md screens S1 and S2:

src/components/Checker.tsx ("use client"): fields cruise line (select from getLines()), claim type (radio: injury/illness/death; something else), date (input type=date, max today). The date label depends on the rule's notice anchor: "Incident date" for incident/claim-arose/cause-arose, otherwise "Last day of your cruise". Optional collapsed "Booking details" with booking date (does not change the numbers, only adds the warning from PRD flow F5). Show a result only after the button is pressed. Keep state in React memory only: NO localStorage, sessionStorage, cookies, URL query params, analytics or network requests that include the date or claim type.

src/components/Result.tsx: shows in this order: line + claim type; notice card; suit card (+ service days text); forum card; clause block (clauseRef, verbatim quote, "Read the full contract" link to source.url, opens with rel="noopener"); version block (versionLabel, versionDate or "not shown by the cruise line", verifiedAt); warnings built from flags (always for any line whose verificationStatus is not "verified"; for "unverified-secondary" show UNVERIFIED_LABEL above the numbers and label them "not confirmed in the contract"); then <Disclaimer />; then "Copy summary" (plain text containing the warning text for non-verified lines, no date input) and "Print" buttons. If a computed date is before today, show DATE_PASSED_LINE next to that card and nothing else conclusive.

For rules with resolution "arbitration" show the arbitration notice instead of a court. For null notice/suit show "Not extracted. Check your ticket contract."

Write Vitest + React Testing Library tests (install @testing-library/react and jsdom as DEV dependencies only) asserting: Disclaimer present for every line and both claim types; version block present; MSC shows "not confirmed in the contract"; no forbidden phrases rendered; window.localStorage and document.cookie are untouched after a calculation.

Use accessible markup (labels, fieldset/legend for the radio, aria-live="polite" on the result region). Run lint, typecheck, tests, build.
```

## Step 6: cruise-line pages

```
Create src/app/[slug]/page.tsx as a static route: generateStaticParams from getLines() slugs, dynamicParams false, generateMetadata using the title pattern in docs/SEO.md. The page is a server component showing, without JavaScript: H1, summary table (notice, suit, service, forum, resolution), the verbatim quote and forum quote with clause references, version block, flags (warn/block as visible warnings), source link, the Disclaimer, and a pre-set <Checker lineId={...} /> below. Add a short FAQ section generated from the data (no invented text): "What does the contract say about notice?", "What does it say about filing suit?", "Which court does the contract name?".

Add links to the line pages on the home page. Add breadcrumb nav. Run lint, typecheck, tests, build, and list the generated routes.
```

## Step 7: the remaining pages

```
Create these static pages with plain, short copy (US English, 8th-grade level, no legalese except quoting contracts), the Disclaimer on each, and a shared header/footer with FOOTER_DISCLAIMER:
- / (home): checker, "How this works" 3 bullets, list of all ten line pages.
- /about/: method and sources; table of every line with source URL, versionLabel, versionDate/not shown, verifiedAt, verificationStatus; a visible "Not yet reviewed by an attorney" notice while meta.attorneyReviewed is false; corrections contact placeholder (I will fill in the email).
- /legal/: disclaimer, privacy statement (PRIVACY_STATEMENT, without the email sentence for now), terms placeholder marked TODO for lawyer text.
- /changes/: change log rendered from data/changelog.json.
- /guides/why-6-months-and-1-year/, /guides/cruise-forum-selection-clause/, /guides/how-written-notice-is-sent/: short explainers. Facts allowed: 46 U.S.C. 30526 sets a floor of 6 months for notice and 1 year for suit on ocean-going vessels; the general maritime default limitation is 3 years (46 U.S.C. 30106); Carnival Corp. v. Shute, 499 U.S. 585 (1991) enforced a cruise forum clause. Do not add any other legal claims and no templates. End each guide with the Disclaimer and a link to the checker.

Do not add any lead form, lawyer directory or "find a lawyer" link. Run lint, typecheck, tests, build.
```

## Step 8: SEO plumbing

```
Implement the SEO plan in docs/SEO.md:
- src/app/sitemap.ts and src/app/robots.ts generated from the data (export-compatible, set `export const dynamic = "force-static"`).
- Canonical URLs via metadata (use a NEXT_PUBLIC_SITE_URL env var with a sensible default).
- src/components/JsonLd.tsx and JSON-LD per docs/SEO.md section 5: WebApplication on /, WebPage + BreadcrumbList + FAQPage on line pages, all values generated from the JSON data (never hand-typed).
- Open Graph metadata. Skip custom OG images for now.

Run build and then print the generated JSON-LD for the Carnival page so I can validate it in Google's Rich Results Test. Do not add analytics or third-party scripts.
```

## Step 9: privacy, accessibility and performance pass

```
Audit the built site (npm run build, then npx serve out or equivalent):
1. Confirm there are no third-party requests, no cookies set and no storage writes after using the checker. Write a short Playwright smoke test ONLY if I say so; otherwise list the manual DevTools steps.
2. Fix accessibility issues: labels, focus order, focus outlines, contrast AA, heading order, aria-live on results, reduced-motion respect.
3. Make sure the static line pages are readable with JavaScript disabled.
4. Report any layout problems at 360 px width.
Do not add libraries. Show me a list of changes and the lint, typecheck, test and build results.
```

## Step 10: turn on the contract watcher

```
Check .github/workflows/contract-watch.yml and scripts/contract-watch.mjs against docs/MONITORING.md. Do not change their behavior. Confirm: the workflow runs validate-data first; it never edits data/cruise-lines.json; permissions are contents write and issues write; the snapshots in data/snapshots are committed. Add an npm script "watch" that runs node scripts/contract-watch.mjs. Add a README section "Contract watcher" that explains how to run it locally and how to review an issue (copy the procedure from docs/MONITORING.md). Run it once locally and report the output.
```

Then, in your terminal: push to GitHub, set Settings → Actions → General → Workflow permissions to "Read and write", and run the workflow manually once.

## Step 11: deploy

```
Prepare deployment for a static host. Add a short DEPLOY.md with exact steps for Cloudflare Pages and for Vercel (build command: npm run build, output directory: out). Set NEXT_PUBLIC_SITE_URL in the instructions. Add security headers where the host allows (as a _headers file for Cloudflare Pages): Content-Security-Policy with default-src 'self', X-Content-Type-Options nosniff, Referrer-Policy strict-origin-when-cross-origin. Verify the build still passes. Do not add a custom domain or any secrets.
```

## Step 12: update data only from sources (use whenever a contract changes)

```
I re-read the contract for <LINE> on <DATE>. Here is the verbatim clause text and the URL:
<paste the clause text>
<paste the URL>
Version label shown by the cruise line: <label or "none shown">. Version date shown: <date or "none shown">.

Update only that line's rule in data/cruise-lines.json: quote verbatim, clauseRef, numbers, forum, source.versionLabel, source.versionDate, source.verifiedAt (today). Keep or add flags as needed. Do not touch any other line. Then run node scripts/validate-data.mjs, add an entry to data/changelog.json (date, line id, what changed, source URL), run tests and build, and show me the diff.
```

## Step 13: pre-launch QA (checklist, no code)

```
Walk through docs/PRD.md section 6 (acceptance criteria AC1 to AC16). For each, give PASS or FAIL and the evidence (test name, file, command output). List anything you could not verify. Do not fix anything in this step; just report.
```

Launch only after: all ACs pass; the rules table has been checked by a maritime attorney in writing; MSC has been read in its own contract text in a browser (until then it stays labelled "not confirmed"); Celebrity's and Carnival's version dates have been re-checked.

## Step 14 (optional, later): email alerts and analytics

Only after the demand test shows interest. Paste:

```
Add a minimal "Email me if this cruise line's contract changes" form on the line pages and /about/. It posts ONLY an email address and a line id to a hosted form service I will name (no server of our own). It must not include any date or claim type. Add consent text and update the privacy statement with the email sentence from docs/LEGAL.md. Add cookieless analytics that records page views and button counts only, never inputs. Update AGENTS.md rule 2 if needed and show me the diff before committing.
```
