import { describe, expect, it } from "vitest";
import { CAPABILITIES, can } from "../../src/domain/policy/rbacPolicy.js";
import { guardedProps } from "../../src/features/auth/capabilityUi.js";
import { permissionDeniedTitle } from "../../src/features/auth/permissionDeniedTitle.js";

describe("permissionDeniedTitle", () => {
  it("returns stable short copy", () => {
    expect(permissionDeniedTitle("add tasks")).toBe("You don't have permission to add tasks.");
    expect(permissionDeniedTitle()).toBe("You don't have permission to do this.");
  });
});

describe("guardedProps", () => {
  it("allows when permitted", () => {
    expect(guardedProps({ allowed: true, mode: "disable", actionLabel: "edit" })).toEqual({
      hidden: false,
      disabled: false,
      title: undefined,
    });
  });

  it("hides destructive actions when denied", () => {
    expect(guardedProps({ allowed: false, mode: "hide" })).toEqual({
      hidden: true,
      disabled: true,
      title: undefined,
    });
  });

  it("disables common edits with tooltip when denied", () => {
    expect(guardedProps({ allowed: false, mode: "disable", actionLabel: "add tasks" })).toEqual({
      hidden: false,
      disabled: true,
      title: "You don't have permission to add tasks.",
    });
  });
});

describe("hybrid matrix cells used by UI", () => {
  it("editor: hide delete/member manage; allow task edits", () => {
    expect(can("editor", CAPABILITIES.PROJECT_DELETE)).toBe(false);
    expect(can("editor", CAPABILITIES.MEMBER_MANAGE)).toBe(false);
    expect(can("editor", CAPABILITIES.TASK_CREATE)).toBe(true);
    expect(can("editor", CAPABILITIES.CSV_IMPORT)).toBe(true);
  });

  it("viewer: hide imports/member manage; disable task create; allow export", () => {
    expect(can("viewer", CAPABILITIES.CSV_IMPORT)).toBe(false);
    expect(can("viewer", CAPABILITIES.MEMBER_MANAGE)).toBe(false);
    expect(can("viewer", CAPABILITIES.TASK_CREATE)).toBe(false);
    expect(can("viewer", CAPABILITIES.CSV_EXPORT)).toBe(true);
  });
});
