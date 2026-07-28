import { describe, expect, it } from "vitest";
import { countTaskWorkingDays } from "../../src/domain/services/ganttService.js";

describe("ganttService.countTaskWorkingDays", () => {
  it("returns 1 for same start and end date", () => {
    expect(
      countTaskWorkingDays({
        project: { holidays: { dates: [] } },
        member: null,
        startDate: "2026-01-05",
        endDate: "2026-01-05",
      })
    ).toBe(1);
  });

  it("counts consecutive weekdays across a weekend span", () => {
    // Thu 2026-01-01 .. Mon 2026-01-05 → Thu, Fri, Mon = 3 working days
    expect(
      countTaskWorkingDays({
        project: { holidays: { dates: [] } },
        member: null,
        startDate: "2026-01-01",
        endDate: "2026-01-05",
      })
    ).toBe(3);
  });

  it("excludes project Custom-region holidays from the span", () => {
    expect(
      countTaskWorkingDays({
        project: {
          holidays: {
            dates: [{ date: "2026-01-02", name: "Custom off", region: "Custom" }],
          },
        },
        member: null,
        startDate: "2026-01-01",
        endDate: "2026-01-05",
      })
    ).toBe(2);
  });

  it("applies region-specific project holidays only when member matches that region", () => {
    const project = {
      holidays: {
        dates: [{ date: "2026-01-06", name: "UAE only", region: "UAE" }],
      },
    };
    const span = { project, startDate: "2026-01-05", endDate: "2026-01-07" };
    // None region: UAE row is not in the assignee holiday set
    expect(countTaskWorkingDays({ ...span, member: { region: "None", leaves: [] } })).toBe(3);
    // UAE member: mid-span weekday is excluded
    expect(countTaskWorkingDays({ ...span, member: { region: "UAE", leaves: [] } })).toBe(2);
  });

  it("counts leave days as non-working for the assignee", () => {
    expect(
      countTaskWorkingDays({
        project: { holidays: { dates: [] } },
        member: {
          region: "None",
          leaves: [{ startDate: "2026-01-02", endDate: "2026-01-02" }],
        },
        startDate: "2026-01-01",
        endDate: "2026-01-05",
      })
    ).toBe(2);
  });

  it("returns at least 1 even when end is before start in calendar order (defensive)", () => {
    expect(
      countTaskWorkingDays({
        project: { holidays: { dates: [] } },
        member: null,
        startDate: "2026-01-10",
        endDate: "2026-01-05",
      })
    ).toBe(1);
  });
});
