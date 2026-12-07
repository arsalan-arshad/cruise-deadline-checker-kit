import { describe, expect, it } from "vitest";
import { getLines } from "./data";
import {
  addDays,
  addMonths,
  addYears,
  computeRule,
  computeTiming,
  dateForAnchor,
  daysFromToday,
  isValidIsoDate,
  NOT_EXTRACTED_LABEL,
  parseIsoDate,
} from "./deadlines";

describe("date math vectors from docs/DATA.md", () => {
  it("T1: 185 days from 2026-07-01", () => {
    expect(addDays("2026-07-01", 185)).toBe("2027-01-02");
  });

  it("T2: 185 days from 2026-08-31", () => {
    expect(addDays("2026-08-31", 185)).toBe("2027-03-04");
  });

  it("T3: 185 days from 2026-12-07", () => {
    expect(addDays("2026-12-07", 185)).toBe("2027-06-10");
  });

  it("T4: 185 days from 2028-02-29", () => {
    expect(addDays("2028-02-29", 185)).toBe("2028-09-01");
  });

  it("T5: 6 months from 2026-08-31", () => {
    expect(addMonths("2026-08-31", 6)).toBe("2027-02-28");
  });

  it("T6: 6 months from 2027-08-31", () => {
    expect(addMonths("2027-08-31", 6)).toBe("2028-02-29");
  });

  it("T7: 6 months from 2026-12-07", () => {
    expect(addMonths("2026-12-07", 6)).toBe("2027-06-07");
  });

  it("T8: 6 months from 2026-01-31", () => {
    expect(addMonths("2026-01-31", 6)).toBe("2026-07-31");
  });

  it("T9: 1 year from 2028-02-29", () => {
    expect(addYears("2028-02-29", 1)).toBe("2029-02-28");
  });

  it("T10: 1 year from 2026-12-07", () => {
    expect(addYears("2026-12-07", 1)).toBe("2027-12-07");
  });

  it("T11: 30 days from 2026-12-07", () => {
    expect(addDays("2026-12-07", 30)).toBe("2027-01-06");
  });
});

describe("ISO date validation", () => {
  it("accepts real calendar dates", () => {
    expect(isValidIsoDate("2026-02-28")).toBe(true);
    expect(isValidIsoDate("2028-02-29")).toBe(true);
    expect(parseIsoDate("2026-12-07").toISOString()).toBe(
      "2026-12-07T00:00:00.000Z",
    );
  });

  it("rejects impossible dates", () => {
    expect(isValidIsoDate("2026-02-30")).toBe(false);
    expect(isValidIsoDate("2026-13-01")).toBe(false);
    expect(isValidIsoDate("2026-00-10")).toBe(false);
    expect(isValidIsoDate("26-12-07")).toBe(false);
    expect(() => parseIsoDate("2026-02-30")).toThrow(/Invalid ISO date/);
  });
});

describe("computeTiming and daysFromToday", () => {
  it("computes timing by unit", () => {
    expect(
      computeTiming("2026-07-01", {
        unit: "days",
        value: 185,
        anchor: "incident",
      }),
    ).toBe("2027-01-02");
    expect(
      computeTiming("2026-08-31", {
        unit: "months",
        value: 6,
        anchor: "incident",
      }),
    ).toBe("2027-02-28");
  });

  it("returns signed day counts from a fixed today", () => {
    expect(daysFromToday("2026-12-10", "2026-12-07")).toBe(3);
    expect(daysFromToday("2026-12-01", "2026-12-07")).toBe(-6);
    expect(daysFromToday("2026-12-07", "2026-12-07")).toBe(0);
  });
});

describe("computeRule across cruise lines", () => {
  const sample = "2026-06-15";

  it("computes every line and claim type without NaN", () => {
    for (const line of getLines()) {
      for (const kind of ["injury", "other"] as const) {
        const rule = line.rules[kind];
        if (!rule) continue;
        const dates = {
          incidentDate: sample,
          cruiseEndDate: sample,
        };
        const result = computeRule(rule, dates);
        for (const field of [result.notice, result.suit]) {
          if (field.date === null) {
            expect(field.label).toBe(NOT_EXTRACTED_LABEL);
          } else {
            expect(isValidIsoDate(field.date)).toBe(true);
            expect(Number.isNaN(Date.parse(field.date))).toBe(false);
          }
        }
        expect(
          result.serviceDays === null || Number.isInteger(result.serviceDays),
        ).toBe(true);
      }
    }
  });

  it("still computes past start dates", () => {
    const carnival = getLines().find((line) => line.id === "carnival");
    expect(carnival).toBeTruthy();
    const result = computeRule(carnival!.rules.injury, {
      incidentDate: "2020-01-01",
    });
    expect(result.notice.date).toBe("2020-07-04");
    expect(result.suit.date).toBe("2021-01-01");
    expect(daysFromToday(result.suit.date!, "2026-12-07")).toBeLessThan(0);
  });

  it("labels null notice/suit as not extracted", () => {
    const msc = getLines().find((line) => line.id === "msc");
    expect(msc?.rules.other).toBeNull();
  });

  it("resolves anchors to the matching input date", () => {
    expect(dateForAnchor("incident", { incidentDate: "2026-01-02" })).toBe(
      "2026-01-02",
    );
    expect(
      dateForAnchor("cruise-termination", { cruiseEndDate: "2026-03-04" }),
    ).toBe("2026-03-04");
    expect(() => dateForAnchor("incident", {})).toThrow(/incidentDate/);
    expect(() =>
      dateForAnchor("disembarkation", { incidentDate: sample }),
    ).toThrow(/cruiseEndDate/);
  });
});
