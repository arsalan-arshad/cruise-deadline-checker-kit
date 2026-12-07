# LEGAL.md: disclaimers, guardrails, what not to monetize

Not legal advice. This file records research and sensible defaults for a developer. It is not a substitute for an hour with a lawyer. **Before launch**: (1) have a licensed maritime attorney review the rules table and the disclaimer in writing; (2) before any lead passes to a lawyer or any lawyer pays anything, get a Florida legal-ethics opinion from a Florida lawyer and, if wanted, call The Florida Bar Ethics Hotline (800-235-8619, published on the Bar's Qualifying Providers page).

Sources checked 2026-12-07 (Bar pages, not the full rule text):
- The Florida Bar, Qualifying Providers: https://www.floridabar.org/ethics/etad/qualifying-providers-lawyer-referral-services/
- The Florida Bar, Ethics Alert: Business Arrangements with Nonlawyers: https://www.floridabar.org/ethics/etarticles/ethics-alert-business-arrangements-with-nonlawyers/
- Rules Regulating The Florida Bar, Chapter 4 (rule text is linked from the Bar's site; read it yourself before relying on any rule number below).

## 1. What this site is and is not

It is a published reference tool: it quotes each cruise line's own contract and does date arithmetic. It does not look at anyone's facts, does not say whether a claim is valid, late or timely, does not choose a lawyer for anyone and does not prepare legal documents.

Keep it that way. The Florida Bar's ethics alert (linked above) cites Florida Supreme Court cases where a non-lawyer company was found to be engaged in the unlicensed practice of law because it answered legal questions and decided what a person's circumstances called for. The checker stays on the safe side by: showing contract text, showing arithmetic, never concluding anything about a person's claim, and never taking facts about the injury.

## 2. Disclaimer copy

Use these strings verbatim in `src/content/disclaimer.ts`. Change them only when a lawyer edits them.

### Short (shown on every result and every cruise-line page, directly under the result)

> This tool shows what each cruise line's published ticket contract says and does date arithmetic. It is information only, not legal advice. Your own ticket contract controls, and it may differ from the version shown here. We cannot tell whether a deadline applies to your situation. If you were hurt or have a claim, talk to a licensed maritime attorney as soon as possible.

### Date-passed line (replaces any conclusion when the computed date is before today)

> This date has passed according to the contract text. Speak to a licensed maritime attorney promptly; some situations may change how deadlines apply.

### Footer (every page)

> Cruise Claim Deadline Checker is an information service, not a law firm or a lawyer referral service, and is not endorsed by any bar association. Use of this site does not create an attorney-client relationship. Contract text is copied from public sources; check the source link and your own ticket. Not yet reviewed by an attorney.

(While `meta.attorneyReviewed` is `false`, the last sentence is mandatory. When a licensed attorney has reviewed the rules table in writing, change it to "Rules table reviewed by [name], [bar and state], on [date]." only with that attorney's written consent.)

### Unverified line label (MSC while `unverified-secondary`)

> Not confirmed in the contract. These figures come from secondary sources, not from the cruise line's own contract text. Check your ticket contract before relying on them.

### Privacy statement (`/legal/`)

> The dates you enter are used only in your browser to show the result. They are not sent to us, not stored, and not put in the web address. We do not use advertising or tracking cookies. If you choose to give us an email address for contract-change alerts, we use it only for that.

(Only publish the email sentence if the alert form exists.)

## 3. Words never to use

Never write, in code, tests, copy, titles, meta descriptions or generated content: "time barred", "time-barred", "too late", "you still have time", "you have a case", "you do not have a case", "you are entitled", "you should sue", "guaranteed", "most accurate", "never miss a deadline". For a past date use only the date-passed line above.

A test in `src/` must fail the build if these phrases appear in any file under `src/`. (The phrases appear in `AGENTS.md`, `.cursor/rules` and this file on purpose, so the test must scan `src/` only.)

## 4. Content accuracy guardrails

- Quote the contract; never paraphrase a clause into a rule without showing the quote.
- Show version label, version date (or "not shown"), verified date and the source link on every result.
- Show a warning for every line whose status is not `verified`.
- Say plainly that the contract in force at booking may be an older one, that residence can change which contract applies, and that charter or resale bookings may use another contract (Celebrity publishes a separate resale contract).
- Corrections: publish a monitored email address on `/about/` and fix errors fast; log them in `data/changelog.json`.

## 5. Florida Bar guardrails, if leads are ever passed to lawyers

These apply to lawyers, not to a developer, but any lawyer who works with the site is bound by them, and a site that causes a lawyer to break them will not get used. Summaries below follow the Bar's own pages; rule numbers are as cited there.

Do not, without a Florida ethics lawyer's sign-off:
- Take or give money per lead, per signed client or as a percentage of any recovery. A Florida lawyer cannot pay a referral fee or give anything of value to a nonlawyer for recommending the lawyer's services (Rule 4-7.17(b)) and cannot divide fees with a nonlawyer (Rule 4-5.4(a)).
- Choose a lawyer for a passenger, steer a passenger to one lawyer, or direct a lawyer's work (the Bar says nonlawyers cannot choose a lawyer for a client or direct the representation).
- Contact injured people on a lawyer's behalf (Rules 4-7.18(a) and 4-8.4(a): a lawyer cannot directly contact prospective clients to offer representation or allow someone else to do so for them).
- Hold or move client money.
- Present the site in a way that suggests it is a law firm or provides legal services.

A for-profit lead, matching, directory or pooled-advertising service ("qualifying provider") can be used by Florida lawyers only if it meets Rule 4-7.22. Per the Bar's page, the provider must, among other things:
- comply with the lawyer advertising rules in its own ads;
- not charge a fee that is a division or sharing of legal fees (only the Bar's own and Bar-approved nonprofit referral services may);
- match consumers only to lawyers authorized to practice in Florida when the services are the practice of law in Florida;
- not engage in in-person solicitation;
- not require or pressure lawyers to make cross-referrals;
- report the participating lawyers to the Bar annually (July 1) and give them documentation of compliance;
- disclose the location (city, town or county) of the lawyer's bona fide office when a referral or match is made;
- use its actual or registered name and not imply Bar endorsement or that it is a law firm;
- have at least four lawyers from four different firms participating.

Participating lawyers also have their own reporting duty (the Bar page says within 15 days of agreeing to participate or ending participation). Rules in other states differ; the checker is US-wide, so any lawyer-facing feature needs a state-by-state review.

## 6. What not to monetize (and what is lower risk)

Do not build, in this project, until a lawyer has cleared the structure in writing:

| Do not | Why |
|---|---|
| Sell leads, or charge per inquiry or per signed case | Collides with 4-7.17(b) and 4-5.4(a) for any Florida lawyer who pays |
| Take a percentage of a settlement or fee | Fee sharing with a nonlawyer, 4-5.4(a) |
| "Exclusive" territory or "preferred lawyer" placement tied to case flow | Looks like steering and a referral service |
| Show one lawyer's phone number or "call now" as the primary result | Turns the tool into lead generation and invites advertising-rule issues |
| Run ads for lawyers inside results | Advertising rules (Rule 4-7) apply to the lawyer, and it undercuts trust in the dates |
| Sell the email list or inputs | Privacy promise and ethics |
| Charge passengers | The free passenger tool is the demand test; paying passengers invites advice-like expectations |

Lower-risk directions (still get a one-hour ethics review before the first sale):
- A flat monthly software subscription from law firms for a matter tracker, calendar sync and change alerts. The fee is for software, not for referrals.
- A flat fee for an embeddable widget on a firm's own site.
- A paid feed or API of dated contract changes for maritime firms and insurers.
- A flat-fee, honestly labelled directory or sponsorship only if the whole thing meets Rule 4-7.22 (four firms minimum, annual Bar report, no fee splitting), and only after the owner has paid for advice.

## 7. Operational legal housekeeping

- Terms of use on `/legal/`: information only, no warranty, no attorney-client relationship, limit liability to the extent allowed; ask the reviewing lawyer to draft or approve this text.
- Copyright: contract quotes are short excerpts with attribution and a link. Do not republish whole contracts.
- Do not use cruise line logos or imply affiliation. Use plain text names. Add: "Cruise line names are used only to identify the contracts. Not affiliated with any cruise line."
- Check each cruise line's site terms before scheduled fetching; weekly single-page requests with an identifiable user agent are modest, but stop immediately if asked.
- Insurance: consider professional-liability or tech E&O cover if the tool starts to get real traffic or is sold to firms.
