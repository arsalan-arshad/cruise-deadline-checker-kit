/** @vitest-environment jsdom */
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { SHORT_DISCLAIMER, UNVERIFIED_LABEL } from "@/content/disclaimer";
import { getLines } from "@/lib/data";
import { computeRule } from "@/lib/deadlines";
import { Result } from "./Result";

afterEach(() => {
  cleanup();
});

const TODAY = "2026-12-07";
const START = "2026-06-15";

describe("Result", () => {
  it("shows disclaimer and version for every line and claim type", () => {
    for (const line of getLines()) {
      for (const claimType of ["injury", "other"] as const) {
        const rule =
          claimType === "injury" ? line.rules.injury : line.rules.other;
        cleanup();
        if (!rule) {
          render(
            <Result
              line={line}
              claimType={claimType}
              computed={null}
              ruleMissing
              today={TODAY}
            />,
          );
        } else {
          const computed = computeRule(rule, {
            incidentDate: START,
            cruiseEndDate: START,
          });
          render(
            <Result
              line={line}
              claimType={claimType}
              computed={computed}
              today={TODAY}
            />,
          );
        }

        expect(screen.getByRole("note").textContent).toContain(
          SHORT_DISCLAIMER.slice(0, 40),
        );
        expect(
          screen.getByText(/Contract version:/i).textContent,
        ).toMatch(line.source.versionLabel);
      }
    }
  });

  it("labels MSC as not confirmed in the contract", () => {
    const msc = getLines().find((line) => line.id === "msc");
    expect(msc).toBeTruthy();
    const computed = computeRule(msc!.rules.injury, {
      incidentDate: START,
      cruiseEndDate: START,
    });
    render(
      <Result line={msc!} claimType="injury" computed={computed} today={TODAY} />,
    );
    expect(screen.getByText(UNVERIFIED_LABEL)).toBeTruthy();
    expect(
      screen.getAllByText(/not confirmed in the contract/i).length,
    ).toBeGreaterThan(0);
  });

  it("renders no forbidden phrases for a sample calculation", () => {
    const carnival = getLines().find((line) => line.id === "carnival")!;
    const computed = computeRule(carnival.rules.injury, {
      incidentDate: START,
      cruiseEndDate: START,
    });
    const { container } = render(
      <Result
        line={carnival}
        claimType="injury"
        computed={computed}
        today={TODAY}
      />,
    );
    const text = container.textContent?.toLowerCase() ?? "";
    const fragments = [
      ["time", " barred"],
      ["too", " late"],
      ["you still", " have time"],
      ["you have", " a case"],
    ];
    for (const parts of fragments) {
      expect(text.includes(parts.join(""))).toBe(false);
    }
  });
});
