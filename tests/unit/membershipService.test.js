import { describe, expect, it } from "vitest";
import { AuthorizationError } from "../../src/domain/policy/rbacPolicy.js";
import {
  MembershipError,
  inviteUser,
  listMemberships,
  membershipFromUser,
  ownerCount,
  removeMembership,
  transferOwnership,
  updateRole,
} from "../../src/domain/services/membershipService.js";
import { buildProjectFromForm } from "../../src/domain/services/projectService.js";

const ownerProject = {
  id: "p1",
  memberships: [
    { userId: "u-owner", email: "owner@acme.com", role: "owner" },
    { userId: "u-editor", email: "editor@acme.com", role: "editor" },
  ],
};

describe("membershipService", () => {
  it("invites a viewer and attaches a known user id", () => {
    const next = inviteUser({
      project: ownerProject,
      email: " New.Viewer@Acme.com ",
      inviteRole: "viewer",
      role: "owner",
      resolveUser: (email) => ({ id: "u-new", email }),
    });

    expect(listMemberships(next)).toEqual([
      ...ownerProject.memberships,
      { userId: "u-new", email: "new.viewer@acme.com", role: "viewer" },
    ]);
  });

  it("rejects duplicate, invalid email, invalid role, and editor invites", () => {
    expect(() =>
      inviteUser({ project: ownerProject, email: "owner@acme.com", inviteRole: "viewer", role: "owner" })
    ).toThrow(MembershipError);
    expect(() =>
      inviteUser({ project: ownerProject, email: "not-an-email", inviteRole: "viewer", role: "owner" })
    ).toThrow(/valid email/i);
    expect(() =>
      inviteUser({ project: ownerProject, email: "ok@acme.com", inviteRole: "Admin", role: "owner" })
    ).toThrow(/owner, editor, or viewer/i);
    expect(() =>
      inviteUser({ project: ownerProject, email: "ok@acme.com", inviteRole: "viewer", role: "editor" })
    ).toThrow(AuthorizationError);
  });

  it("updates a role and blocks demoting the last owner", () => {
    const promoted = updateRole({
      project: ownerProject,
      target: { email: "editor@acme.com" },
      nextRole: "owner",
      role: "owner",
    });
    expect(promoted.memberships[1].role).toBe("owner");

    const onlyOwner = { memberships: [{ email: "solo@acme.com", role: "owner" }] };
    expect(() =>
      updateRole({ project: onlyOwner, target: { email: "solo@acme.com" }, nextRole: "editor", role: "owner" })
    ).toThrow(/at least one owner/i);
    expect(() =>
      removeMembership({ project: onlyOwner, target: { email: "solo@acme.com" }, role: "owner" })
    ).toThrow(/at least one owner/i);
  });

  it("removes a non-owner membership", () => {
    const next = removeMembership({
      project: ownerProject,
      target: { userId: "u-editor" },
      role: "owner",
    });
    expect(ownerCount(next.memberships)).toBe(1);
    expect(next.memberships).toHaveLength(1);
  });

  it("transfers ownership and demotes the acting owner", () => {
    const next = transferOwnership({
      project: ownerProject,
      target: { email: "editor@acme.com" },
      actor: { userId: "u-owner" },
      role: "owner",
    });
    expect(next.memberships.find((m) => m.email === "editor@acme.com").role).toBe("owner");
    expect(next.memberships.find((m) => m.email === "owner@acme.com").role).toBe("editor");
  });

  it("seeds the creating user as owner on a new project", () => {
    const project = buildProjectFromForm({
      form: { name: "Owned", description: "", groups: [], taskTypes: [] },
      createProjectId: () => "p-new",
      createdAt: "2026-08-31T00:00:00.000Z",
      role: "editor",
      actor: { id: "u-ed", email: "Editor@Acme.com" },
    });
    expect(project.memberships).toEqual([{ userId: "u-ed", email: "editor@acme.com", role: "owner" }]);
  });

  it("builds a membership from a user", () => {
    expect(membershipFromUser({ id: "u1", email: "A@B.com" }, "viewer")).toEqual({
      userId: "u1",
      email: "a@b.com",
      role: "viewer",
    });
  });
});
