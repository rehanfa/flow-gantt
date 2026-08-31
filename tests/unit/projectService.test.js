import { describe, expect, it } from "vitest";
import { AuthorizationError } from "../../src/domain/policy/rbacPolicy.js";
import {
  DEFAULT_PROJECT_GROUPS,
  appendAuthorizedProject,
  buildProjectFromForm,
  createDefaultProjectForm,
  removeAuthorizedProject,
} from "../../src/domain/services/projectService.js";

describe("projectService", () => {
  it("builds a default project form", () => {
    const form = createDefaultProjectForm();

    expect(form.name).toBe("");
    expect(form.groups).toEqual(DEFAULT_PROJECT_GROUPS);
    expect(form.taskTypes.length).toBeGreaterThan(0);
  });

  it("builds a new project with normalized defaults", () => {
    const project = buildProjectFromForm({
      form: { name: "New Project", description: "Demo", groups: [], taskTypes: [] },
      createProjectId: () => "p123",
      createdAt: "2026-04-03T00:00:00.000Z",
      role: "owner",
    });

    expect(project.id).toBe("p123");
    expect(project.members).toEqual([]);
    expect(project.memberships).toEqual([]);
    expect(project.tasks).toEqual([]);
    expect(project.status).toBe("Planning");
    expect(project.groups).toEqual(DEFAULT_PROJECT_GROUPS);
    expect(project.taskTypes.length).toBeGreaterThan(0);
  });

  it("seeds creator membership when actor is provided", () => {
    const project = buildProjectFromForm({
      form: { name: "Owned", description: "Demo", groups: [], taskTypes: [] },
      createProjectId: () => "p124",
      createdAt: "2026-04-03T00:00:00.000Z",
      role: "editor",
      actor: { id: "u-ed", email: "ed@acme.com" },
    });
    expect(project.memberships).toEqual([{ userId: "u-ed", email: "ed@acme.com", role: "owner" }]);
  });

  it("preserves project identity when editing", () => {
    const project = buildProjectFromForm({
      existingProject: { id: "p1", members: ["m1"], tasks: [{ id: "t1" }], status: "Active" },
      form: { name: "Renamed", groups: ["Ops"], taskTypes: ["Task"] },
      role: "editor",
    });

    expect(project.id).toBe("p1");
    expect(project.name).toBe("Renamed");
    expect(project.groups).toEqual(["Ops"]);
    expect(project.taskTypes).toEqual(["Task"]);
  });

  it("allows editor to create but not delete projects", () => {
    const created = appendAuthorizedProject([], { id: "p9", name: "X" }, "editor");
    expect(created).toHaveLength(1);
    expect(() => removeAuthorizedProject(created, "p9", "editor")).toThrow(AuthorizationError);
    expect(removeAuthorizedProject(created, "p9", "owner")).toEqual([]);
  });
});
