import { describe, expect, it } from "vitest";
import { createAuthService } from "../../src/domain/services/authService.js";
import { createLocalAuthAdapter } from "../../src/services/auth/createLocalAuthAdapter.js";
import { findLocalDemoUser, LOCAL_DEMO_PROJECT_MEMBERSHIPS } from "../../src/domain/seeds/localDemoUsers.js";
import { resolveProjectRole } from "../../src/domain/policy/resolveProjectRole.js";

describe("local demo role users", () => {
  it("maps known emails to collaboration roles", () => {
    expect(findLocalDemoUser("owner@ganttflow.local").roles).toEqual(["owner"]);
    expect(findLocalDemoUser("editor@ganttflow.local").roles).toEqual(["editor"]);
    expect(findLocalDemoUser("viewer@ganttflow.local").roles).toEqual(["viewer"]);
  });

  it("signs in demo users with matching session roles", async () => {
    const memory = { store: new Map(), getItem(k) { return this.store.get(k) ?? null; }, setItem(k, v) { this.store.set(k, v); }, removeItem(k) { this.store.delete(k); } };
    const service = createAuthService(createLocalAuthAdapter({ storage: memory }));

    const editor = await service.signInWithEmail({ email: "editor@ganttflow.local", password: "x" });
    expect(editor.user.roles).toEqual(["editor"]);
    expect(editor.user.id).toBe("local-user-editor");

    const viewer = await service.signInWithEmail({ email: "viewer@ganttflow.local", password: "x" });
    expect(viewer.user.roles).toEqual(["viewer"]);
  });

  it("resolves project role from seeded memberships for demo users", () => {
    const project = { memberships: [...LOCAL_DEMO_PROJECT_MEMBERSHIPS] };
    expect(
      resolveProjectRole({
        session: { user: { id: "local-user-editor", email: "editor@ganttflow.local", roles: ["editor"] } },
        project,
      })
    ).toBe("editor");
    expect(
      resolveProjectRole({
        session: { user: { id: "local-user-viewer", email: "viewer@ganttflow.local", roles: ["viewer"] } },
        project,
      })
    ).toBe("viewer");
  });
});
