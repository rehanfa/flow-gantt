import { describe, expect, it } from "vitest";
import {
  importHolidayCsv,
  mergeImportedHolidays,
  parseImportedHolidayCsv,
} from "../../src/domain/services/holidayService.js";

describe("holidayService", () => {
  it("parses imported holiday csv rows", () => {
    const holidays = parseImportedHolidayCsv([
      "Date (YYYY-MM-DD),Holiday Name,Region",
      "2026-12-25,Winter Break,UAE",
      "2026-12-31,Year End,Custom",
    ].join("\n"));

    expect(holidays).toEqual([
      { date: "2026-12-25", name: "Winter Break", region: "UAE" },
      { date: "2026-12-31", name: "Year End", region: "Custom" },
    ]);
  });

  it("merges imported holidays without duplicating existing entries", () => {
    const result = mergeImportedHolidays(
      {
        holidays: {
          dates: [{ date: "2026-12-25", name: "Winter Break", region: "UAE" }],
          regions: ["UAE"],
        },
      },
      [
        { date: "2026-12-25", name: "Winter Break", region: "UAE" },
        { date: "2026-12-31", name: "Year End", region: "Custom" },
      ],
      "owner"
    );

    expect(result.added).toBe(1);
    expect(result.project.holidays.dates).toHaveLength(2);
    expect(result.project.holidays.regions).toEqual(["UAE"]);
  });

  it("imports holiday csv into a project patch", () => {
    const result = importHolidayCsv(
      { holidays: { dates: [], regions: [] } },
      "Date (YYYY-MM-DD),Holiday Name,Region\n2026-12-25,Winter Break,UAE\n",
      "owner"
    );

    expect(result.total).toBe(1);
    expect(result.added).toBe(1);
    expect(result.project.holidays.regions).toEqual(["UAE"]);
  });
});
