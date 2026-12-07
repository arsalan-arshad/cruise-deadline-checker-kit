import { describe, expect, it } from "vitest";
import { getLineBySlug, getLines } from "./data";
import { buildLineFaqs } from "./line-page";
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
