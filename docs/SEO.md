# SEO.md: pages, keywords (hypotheses), schema markup

No search-volume data was pulled. Every keyword below is a hypothesis to test in Google Search Console after launch, not a measured demand figure.

## 1. Reality check

- Law firms already rank for these questions, using free calculators and tables as lead generation: Scheer Legal's calculator https://www.scheerlegal.com/tools/cruise-ship-injury-deadline-calculator/, Integrity and Law's table https://integrityandlaw.com/cruise-lines, Perkins Law's chart https://www.perkinslawoffices.com/cruise-line-lawsuit-chart/, and line pages by Sky Law, Aronfeld and Scolaro Law.
- A new site will take months to rank. Treat the first four to six weeks as a usage test, not a rankings test.
- Differentiators that law-firm pages do not give: the verbatim clause with a link to the carrier's own contract; the contract version and verified date on every page; a public change log that records when contracts change; a calculator that never asks for facts.

## 2. Page plan

| URL | Purpose | Count |
|---|---|---|
| `/` | Checker, "how it works", links to all lines | 1 |
| `/{line}-cruise-injury-deadline/` (slugs in `data/cruise-lines.json`) | One page per line: deadlines, forum, clause quote, version, flags, embedded pre-set checker, FAQ | 10 |
| `/{line}-cruise-claim-other/` (optional, phase 2) | Non-injury claims (luggage, refund, service, discrimination) clocks, only for lines where extracted | up to 6 |
| `/guides/why-6-months-and-1-year/` | Why contracts use 6 months and 1 year (46 U.S.C. § 30526) vs the 3-year maritime default (46 U.S.C. § 30106) | 1 |
| `/guides/cruise-forum-selection-clause/` | What a forum clause is; Carnival Corp. v. Shute, 499 U.S. 585 (1991); why the court differs by line | 1 |
| `/guides/how-written-notice-is-sent/` | General description, addresses printed in each contract, no templates | 1 |
| `/changes/` | Change log from `data/changelog.json` | 1 |
| `/about/` | Method, sources, verification statuses, attorney review status | 1 |
| `/legal/` | Disclaimer, privacy, terms | 1 |

Each line page must be useful with JavaScript disabled: title, summary table, the quote, version block, flags, source link.

## 3. Keyword hypotheses

Primary (one per page, in title and H1):

| Page | Hypothesis query |
|---|---|
| `/` | cruise claim deadline calculator; cruise ship injury deadline calculator; cruise injury statute of limitations calculator |
| Carnival | carnival cruise injury deadline; carnival ticket contract statute of limitations; carnival cruise 185 days notice |
| Royal Caribbean | royal caribbean injury claim deadline; royal caribbean ticket contract notice of claim |
| Celebrity | celebrity cruises injury deadline; celebrity cruise ticket contract time limit |
| NCL | norwegian cruise line injury deadline; ncl guest ticket contract 185 days |
| MSC | msc cruise injury claim deadline; msc cruises where to file lawsuit |
| Princess | princess cruises injury claim time limit |
| Holland America | holland america injury lawsuit where to file (Seattle) |
| Disney | disney cruise injury claim deadline; disney cruise line lawsuit venue |
| Virgin | virgin voyages injury claim deadline |
| Viking | viking cruise injury lawsuit deadline; viking cruises forum selection |

Question-style (FAQ blocks and guides): how long do I have to sue a cruise line; how long do I have to give notice to a cruise line after an injury; where can I sue [line]; can a cruise line shorten the statute of limitations; what is a forum selection clause on a cruise ticket.

Do not target "cruise ship accident lawyer", "cruise injury attorney near me" or similar buyer-intent terms. They are lawyer-lead keywords that pull the site toward referral-service territory (see `docs/LEGAL.md`).

## 4. On-page rules

- One H1 per page. Title format: `{Line} Cruise Injury Claim Deadline: Notice, Suit, Court | Cruise Claim Deadline Checker`. Meta description under 160 characters stating what the page shows, with no promises.
- First screen: the numbers (notice, suit, forum), the version label and verified date, then the quote.
- Internal links: every line page links to the checker, to the three guides and to `/changes/`; the home page links to all ten.
- External links: link to the carrier's contract (`rel="noopener"`), and to primary law (46 U.S.C. §§ 30526, 30106) where useful.
- `generateMetadata` per page; canonical URLs; `sitemap.xml` and `robots.txt` generated from the JSON; Open Graph image per line (text on a plain background; no cruise line logos).
- Keep copy original. Do not copy law-firm text.

## 5. Schema markup (JSON-LD)

Add through a small `<JsonLd>` component in each page. Use only truthful, visible content.

### Home: WebApplication

```json
{
  "@context": "https://schema.org",
  "@type": "WebApplication",
  "name": "Cruise Claim Deadline Checker",
  "url": "https://example.com/",
  "applicationCategory": "UtilitiesApplication",
  "operatingSystem": "Any",
  "browserRequirements": "Requires JavaScript for the date calculation",
  "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" },
  "description": "Shows the written-notice deadline, suit-filing deadline and required court from each cruise line's published ticket contract. Information only, not legal advice."
}
```

### Line pages: WebPage + BreadcrumbList (+ FAQPage)

```json
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "name": "Carnival Cruise Injury Claim Deadline: Notice, Suit, Court",
      "url": "https://example.com/carnival-cruise-injury-deadline/",
      "dateModified": "2026-12-07",
      "isPartOf": { "@type": "WebSite", "name": "Cruise Claim Deadline Checker", "url": "https://example.com/" },
      "about": "Carnival Cruise Line passenger ticket contract time limits",
      "citation": "https://www.carnival.com/about-carnival/legal-notice/ticket-contract"
    },
    {
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://example.com/" },
        { "@type": "ListItem", "position": 2, "name": "Carnival", "item": "https://example.com/carnival-cruise-injury-deadline/" }
      ]
    },
    {
      "@type": "FAQPage",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "What does the Carnival ticket contract say about notice of an injury claim?",
          "acceptedAnswer": { "@type": "Answer", "text": "The contract text says written notice with full particulars must be given within 185 days after the date of the injury (Clause 14(a)). Verified 2026-12-07. Information only, not legal advice; your own ticket contract controls." }
        }
      ]
    }
  ]
}
```

Generate the values from the JSON data, never hand-type them, so the markup always matches the page. Google restricts FAQ rich results for most sites, so add FAQ markup because it is accurate and structured, not because a rich result is expected. Validate with Google's Rich Results Test and the Schema Markup Validator.

### Changes page: ItemList of changelog entries with `datePublished`.

## 6. Measurement

- Google Search Console (verify the domain). Track impressions and clicks per line page.
- Cookieless analytics that does not record inputs. Count: page views, "Show deadlines" clicks (no payload), "Copy summary", outbound clicks to source contracts, email sign-ups.
- Log in a weekly note: queries that earned impressions, pages that earned clicks, replies from lawyers.

## 7. Link and content ideas (no ads)

- Ask maritime attorneys who comment on the rules table (see `docs/LAUNCH.md`) to link to the line pages if they find them accurate.
- Publish the change log when a contract changes. The Viking forum difference between its April 2021 and November 2026 editions is a ready example, as long as the facts are re-checked at publication time.
- Offer the embeddable checker widget to firm sites for a link back.
- Submit to relevant directories (see `docs/LAUNCH.md`).
