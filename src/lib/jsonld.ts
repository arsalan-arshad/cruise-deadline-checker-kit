import { buildLineFaqs } from "./line-page";
import { absoluteUrl } from "./site";
import type { Line } from "./types";

export function homeWebApplicationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Cruise Claim Deadline Checker",
    url: absoluteUrl("/"),
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any",
    browserRequirements: "Requires JavaScript for the date calculation",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    description:
      "Shows the written-notice deadline, suit-filing deadline and required court from each cruise line's published ticket contract. Information only, not legal advice.",
  };
}

export function linePageJsonLd(line: Line) {
  const url = absoluteUrl(`/${line.slug}/`);
  const pageName = `${line.name} Cruise Injury Claim Deadline: Notice, Suit, Court`;
  const faqs = buildLineFaqs(line);

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        name: pageName,
        url,
        dateModified: line.source.verifiedAt ?? undefined,
        isPartOf: {
          "@type": "WebSite",
          name: "Cruise Claim Deadline Checker",
          url: absoluteUrl("/"),
        },
        about: `${line.name} passenger ticket contract time limits`,
        citation: line.source.url,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: absoluteUrl("/"),
          },
          {
            "@type": "ListItem",
            position: 2,
            name: line.name,
            item: url,
          },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer,
          },
        })),
      },
    ],
  };
}

export function changesItemListJsonLd(
  entries: { date: string; summary: string }[],
) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Cruise ticket contract change log",
    url: absoluteUrl("/changes/"),
    itemListElement: entries.map((entry, index) => ({
      "@type": "ListItem",
      position: index + 1,
      datePublished: entry.date,
      name: entry.summary,
    })),
  };
}
