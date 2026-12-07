import { describe, expect, it } from "vitest";
import { getLineById, getLines, getMeta } from "./data";

describe("cruise-lines data", () => {
  it("has exactly 10 lines", () => {
    expect(getLines()).toHaveLength(10);
  });

  it("has unique ids and slugs", () => {
    const lines = getLines();
    const ids = lines.map((line) => line.id);
    const slugs = lines.map((line) => line.slug);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("gives every line an injury rule", () => {
    for (const line of getLines()) {
      expect(line.rules.injury).toBeTruthy();
    }
  });

  it("requires warn or block flags when status is not verified", () => {
    for (const line of getLines()) {
      if (line.verificationStatus === "verified") continue;
      const hasWarnOrBlock = line.flags.some(
        (flag) => flag.severity === "warn" || flag.severity === "block",
      );
      expect(hasWarnOrBlock, `${line.id} needs a warn/block flag`).toBe(true);
    }
  });

  it("keeps MSC as unverified-secondary", () => {
    expect(getLineById("msc")?.verificationStatus).toBe(
      "unverified-secondary",
    );
  });

  it("keeps attorneyReviewed false", () => {
    expect(getMeta().attorneyReviewed).toBe(false);
  });
});
