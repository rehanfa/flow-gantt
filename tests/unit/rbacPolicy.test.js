import { describe, expect, it } from "vitest";
import {
  AuthorizationError,
  CAPABILITIES,
  assertCapability,
  can,
  listCapabilitiesForRole,
  normalizeProjectRole,
} from "../../src/domain/policy/rbacPolicy.js";

describe("rbacPolicy", () => {
  it("normalizes known project roles only", () => {
    expect(normalizeProjectRole("Owner")).toBe("owner");
    expect(normalizeProjectRole("EDITOR")).toBe("editor");
    expect(normalizeProjectRole("Admin")).toBeNull();
    expect(normalizeProjectRole("Member")).toBeNull();
  });

  it("grants owner all capabilities including project.delete and member.manage", () => {
    expect(can("owner", CAPABILITIES.PROJECT_DELETE)).toBe(true);
    expect(can("owner", CAPABILITIES.MEMBER_MANAGE)).toBe(true);
    expect(can("owner", CAPABILITIES.TASK_CREATE)).toBe(true);
  });

  it("allows editor to edit but not delete project or manage members", () => {
    expect(can("editor", CAPABILITIES.TASK_UPDATE)).toBe(true);
    expect(can("editor", CAPABILITIES.PROJECT_UPDATE)).toBe(true);
    expect(can("editor", CAPABILITIES.PROJECT_DELETE)).toBe(false);
    expect(can("editor", CAPABILITIES.MEMBER_MANAGE)).toBe(false);
  });

  it("keeps viewer read-only for writes", () => {
    expect(can("viewer", CAPABILITIES.PROJECT_READ)).toBe(true);
    expect(can("viewer", CAPABILITIES.CSV_EXPORT)).toBe(true);
    expect(can("viewer", CAPABILITIES.TASK_CREATE)).toBe(false);
    expect(can("viewer", CAPABILITIES.PROJECT_CREATE)).toBe(false);
    expect(can("viewer", CAPABILITIES.SETTINGS_MANAGE)).toBe(false);
  });

  it("assertCapability throws AuthorizationError when denied", () => {
    expect(() => assertCapability("viewer", CAPABILITIES.TASK_DELETE)).toThrow(AuthorizationError);
    try {
      assertCapability("editor", CAPABILITIES.PROJECT_DELETE);
    } catch (error) {
      expect(error.code).toBe("FORBIDDEN");
      expect(error.capability).toBe(CAPABILITIES.PROJECT_DELETE);
      expect(error.role).toBe("editor");
    }
  });

  it("lists capabilities for a role", () => {
    expect(listCapabilitiesForRole("viewer")).toEqual([
      CAPABILITIES.PROJECT_READ,
      CAPABILITIES.CSV_EXPORT,
    ]);
  });
});
