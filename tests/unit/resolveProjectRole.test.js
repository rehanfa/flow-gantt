import { describe, expect, it } from "vitest";
import { resolveProjectRole } from "../../src/domain/policy/resolveProjectRole.js";

describe("resolveProjectRole", () => {
  it("prefers project membership over session roles", () => {
    const role = resolveProjectRole({
      session: { user: { id: "u1", email: "a@b.com", roles: ["owner"] } },
      project: {
        memberships: [{ userId: "u1", role: "editor" }],
      },
    });
    expect(role).toBe("editor");
  });

  it("matches membership by email when userId is absent", () => {
    const role = resolveProjectRole({
      session: { user: { id: "u1", email: "Editor@Acme.com", roles: ["owner"] } },
      project: {
        memberships: [{ email: "editor@acme.com", role: "viewer" }],
      },
    });
    expect(role).toBe("viewer");
  });

  it("falls back to the first valid session role", () => {
    const role = resolveProjectRole({
      session: { user: { id: "u1", email: "a@b.com", roles: ["Admin", "editor"] } },
      project: { memberships: [] },
    });
    expect(role).toBe("editor");
  });

  it("defaults to viewer when membership and session roles are missing", () => {
    expect(
      resolveProjectRole({
        session: { user: { id: "u1", email: "a@b.com", roles: [] } },
        project: {},
      })
    ).toBe("viewer");
  });

  it("defaults to viewer for anonymous/missing user", () => {
    expect(resolveProjectRole({ session: null, project: { memberships: [] } })).toBe("viewer");
  });
});
