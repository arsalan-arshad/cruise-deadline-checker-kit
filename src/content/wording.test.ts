import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// Build phrases from fragments so this file does not match the scan.
const FORBIDDEN = [
  ["time", " barred"].join(""),
  ["time", "-barred"].join(""),
  ["too", " late"].join(""),
  ["you still", " have time"].join(""),
  ["you have", " a case"].join(""),
  ["you do not", " have a case"].join(""),
  ["you are", " entitled"].join(""),
  ["you should", " sue"].join(""),
  ["guaran", "teed"].join(""),
  ["most", " accurate"].join(""),
  ["never miss", " a deadline"].join(""),
];

function listFiles(dir: string): string[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...listFiles(full));
    } else if (/\.(ts|tsx|js|jsx|css|md|json)$/.test(entry.name)) {
      files.push(full);
    }
  }
  return files;
}

describe("forbidden wording in src/", () => {
  it("contains none of the forbidden legal-conclusion phrases", () => {
    const srcRoot = path.resolve(__dirname, "..");
    const files = listFiles(srcRoot);
    const hits: string[] = [];

    for (const file of files) {
      // Skip this test file; fragments are joined only in memory above.
      if (file.endsWith(`${path.sep}wording.test.ts`)) continue;
      const text = fs.readFileSync(file, "utf8");
      const lower = text.toLowerCase();
      for (const phrase of FORBIDDEN) {
        if (lower.includes(phrase.toLowerCase())) {
          hits.push(`${path.relative(srcRoot, file)}: ${phrase}`);
        }
      }
    }

    expect(hits).toEqual([]);
  });
});
