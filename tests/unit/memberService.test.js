import { describe, expect, it } from "vitest";
import { AuthorizationError } from "../../src/domain/policy/rbacPolicy.js";
import {
  addLeaveForMember,
  removeLeaveForMember,
  saveMemberForProject,
} from "../../src/domain/services/memberService.js";

describe("memberService", () => {
  it("adds a new member to members state and project team", () => {
    const result = saveMemberForProject({
      project: { members: ["m1"] },
      members: [{ id: "m1", name: "Alice" }],
      member: { id: "m2", name: "Bob" },
      role: "owner",
    });

    expect(result.exists).toBe(false);
    expect(result.members.map((member) => member.id)).toEqual(["m1", "m2"]);
    expect(result.project.members).toEqual(["m1", "m2"]);
  });

  it("updates an existing member without mutating project membership", () => {
    const result = saveMemberForProject({
      project: { members: ["m1"] },
      members: [{ id: "m1", name: "Alice" }],
      member: { id: "m1", name: "Alice Updated" },
      role: "owner",
    });

    expect(result.exists).toBe(true);
    expect(result.members[0].name).toBe("Alice Updated");
    expect(result.project.members).toEqual(["m1"]);
  });

  it("adds and removes leave entries for a member", () => {
    const members = [{ id: "m1", name: "Alice", leaves: [] }];
    const member = members[0];
    const leave = { id: "lv1", type: "Annual", startDate: "2026-04-01", endDate: "2026-04-02" };

    const added = addLeaveForMember({ members, member, leave, role: "owner" });
    expect(added.member.leaves).toEqual([leave]);

    const removed = removeLeaveForMember({
      members: added.members,
      member: added.member,
      leaveIndex: 0,
      role: "owner",
    });
    expect(removed.member.leaves).toEqual([]);
  });

  it("rejects editor member management", () => {
    expect(() =>
      saveMemberForProject({
        project: { members: [] },
        members: [],
        member: { id: "m2", name: "Bob" },
        role: "editor",
      })
    ).toThrow(AuthorizationError);
  });
});
