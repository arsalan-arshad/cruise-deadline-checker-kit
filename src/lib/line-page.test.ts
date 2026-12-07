import { describe, expect, it } from "vitest";
import { getLineBySlug, getLines } from "./data";
import {
  buildLineFaqs,
  formatService,
  SERVICE_NOT_STATED,
  SERVICE_NOT_VERIFIED,
} from "./line-page";
import { linePageJsonLd } from "./jsonld";

describe("line page FAQ and JSON-LD", () => {
  it("builds three FAQs from data for every line", () => {
    for (const line of getLines()) {
      const faqs = buildLineFaqs(line);
      expect(faqs).toHaveLength(3);
      expect(faqs[0]?.question).toMatch(/notice/i);
      expect(faqs[1]?.question).toMatch(/filing suit/i);
      expect(faqs[2]?.question).toMatch(/court/i);
      for (const faq of faqs) {
        expect(faq.answer.length).toBeGreaterThan(20);
        expect(faq.answer.toLowerCase()).toContain("not legal advice");
      }
    }
  });

  it("does not repeat the Viking notice quote in the suit FAQ", () => {
    const viking = getLineBySlug("viking-cruise-injury-deadline");
    expect(viking).toBeTruthy();
    const faqs = buildLineFaqs(viking!);
    const noticeQuote = viking!.rules.injury.quote!;
    expect(faqs[0]?.answer).toContain(noticeQuote);
    expect(faqs[1]?.answer).not.toContain(noticeQuote);
    expect(faqs[1]?.answer).toMatch(/1 year after incident/i);
    expect(faqs[2]?.answer).toContain("THIRD PARTY BENEFICIARY");
  });

  it("formats null serviceDays for visitors", () => {
    expect(formatService(null)).toBe(SERVICE_NOT_STATED);
    expect(formatService(null, "verified")).toBe(SERVICE_NOT_STATED);
    expect(formatService(null, "unverified-secondary")).toBe(
      SERVICE_NOT_VERIFIED,
    );
    expect(formatService(120)).toBe("120 days after filing");
  });

  it("requires publicMessage on every flag and never exposes internal message keywords on render helpers", () => {
    for (const line of getLines()) {
      for (const flag of line.flags) {
        expect(flag.publicMessage.length).toBeGreaterThan(10);
        const low = flag.publicMessage.toLowerCase();
        for (const bad of [
          "hash",
          "watcher",
          "curl",
          "fetch",
          "re-verify",
          "launch",
        ]) {
          expect(low).not.toContain(bad);
        }
      }
    }
  });

  it("builds Carnival JSON-LD from the line record", () => {
    const carnival = getLineBySlug("carnival-cruise-injury-deadline");
    expect(carnival).toBeTruthy();
    const json = linePageJsonLd(carnival!);
    expect(json["@graph"]).toHaveLength(3);
    const graph = json["@graph"] as Record<string, unknown>[];
    expect(graph[0]?.["@type"]).toBe("WebPage");
    expect(graph[1]?.["@type"]).toBe("BreadcrumbList");
    expect(graph[2]?.["@type"]).toBe("FAQPage");
    expect(JSON.stringify(json)).toContain(carnival!.source.url);
  });
});
