import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

const SRC_ROOT = join(process.cwd(), "src");

function listSourceFiles(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) {
      out.push(...listSourceFiles(full));
      continue;
    }
    if (/\.(tsx?|jsx?)$/.test(name) && !/\.test\.(tsx?|jsx?)$/.test(name)) {
      out.push(full);
    }
  }
  return out;
}

describe("privacy source guard", () => {
  it("does not persist checker inputs via storage, URL APIs, cookies, or analytics", () => {
    const files = listSourceFiles(SRC_ROOT);
    const banned = [
      // Built from fragments so this file does not trip wording scanners later.
      ["local", "Storage.", "setItem"],
      ["session", "Storage.", "setItem"],
      ["document.", "cookie"],
      ["history.", "pushState"],
      ["history.", "replaceState"],
      ["URLSearch", "Params"],
      ["search", "Params"],
      ["gtag", "("],
      ["google-", "analytics"],
      ["plausible", "("],
      ["posthog", "."],
    ].map((parts) => parts.join(""));

    const hits: string[] = [];
    for (const file of files) {
      const text = readFileSync(file, "utf8");
      const rel = relative(process.cwd(), file);
      for (const phrase of banned) {
        if (text.includes(phrase)) {
          hits.push(`${rel}: ${phrase}`);
        }
      }
    }

    expect(hits).toEqual([]);
  });

  it("checker form posts to # so a no-JS submit cannot leak inputs into the URL", () => {
    const checker = readFileSync(
      join(SRC_ROOT, "components", "Checker.tsx"),
      "utf8",
    );
    expect(checker).toMatch(/method=["']post["']/i);
    expect(checker).toMatch(/action=["']#["']/);
  });
});
