import { describe, expect, it } from "vitest";
import {
  BASE_DATE,
  addCalendarDays,
  addWorkingDays,
  addWorkingDaysWithHolidays,
  daysFromBase,
  fromDisplay,
  parseDate,
  toDisplay,
  toISO,
  workingDaysBetween,
} from "../../src/domain/utils/dateUtils.js";

describe("dateUtils", () => {
  it("toISO formats local date components", () => {
    expect(toISO(new Date(2026, 5, 7))).toBe("2026-06-07");
  });

  it("parseDate parses YYYY-MM-DD in local calendar", () => {
    const d = parseDate("2026-03-15");
    expect(d.getFullYear()).toBe(2026);
    expect(d.getMonth()).toBe(2);
    expect(d.getDate()).toBe(15);
  });

  it("toDisplay converts ISO to DD/MM/YYYY display", () => {
    expect(toDisplay("2026-01-05")).toBe("05/01/2026");
    expect(toDisplay("")).toBe("");
  });

  it("fromDisplay parses DD/MM/YYYY to ISO", () => {
    expect(fromDisplay("5/1/2026")).toBe("2026-01-05");
    expect(fromDisplay("05/01/26")).toBe("2026-01-05");
  });

  it("daysFromBase matches BASE_DATE origin", () => {
    expect(daysFromBase(BASE_DATE)).toBe(0);
    expect(daysFromBase(new Date(2026, 0, 2))).toBe(1);
  });

  it("workingDaysBetween includes both endpoints on weekdays", () => {
    // Thu–Fri = 2 weekdays
    expect(workingDaysBetween("2026-01-01", "2026-01-02")).toBe(2);
  });

  it("addWorkingDays advances skipping weekends", () => {
    // Fri 2026-01-02 + 1 working day → Mon 2026-01-05
    expect(addWorkingDays("2026-01-02", 1)).toBe("2026-01-05");
  });

  it("addCalendarDays adds wall-calendar days", () => {
    expect(addCalendarDays("2026-01-30", 3)).toBe("2026-02-02");
  });

  it("addWorkingDaysWithHolidays skips weekend and holiday set entries", () => {
    const hol = new Set(["2026-01-05"]);
    expect(addWorkingDaysWithHolidays("2026-01-02", 1, hol)).toBe("2026-01-06");
  });

  it("addWorkingDaysWithHolidays falls back when holiday set is empty", () => {
    expect(addWorkingDaysWithHolidays("2026-01-02", 1, new Set())).toBe("2026-01-05");
  });
});
