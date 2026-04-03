import { describe, expect, it } from "vitest";
import {
  DEFAULT_PROJECT_GROUPS,
  buildProjectFromForm,
  createDefaultProjectForm,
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
    });

    expect(project.id).toBe("p123");
    expect(project.members).toEqual([]);
    expect(project.tasks).toEqual([]);
    expect(project.status).toBe("Planning");
    expect(project.groups).toEqual(DEFAULT_PROJECT_GROUPS);
    expect(project.taskTypes.length).toBeGreaterThan(0);
  });

  it("preserves project identity when editing", () => {
    const project = buildProjectFromForm({
      existingProject: { id: "p1", members: ["m1"], tasks: [{ id: "t1" }], status: "Active" },
      form: { name: "Renamed", groups: ["Ops"], taskTypes: ["Task"] },
    });

    expect(project.id).toBe("p1");
    expect(project.name).toBe("Renamed");
    expect(project.groups).toEqual(["Ops"]);
    expect(project.taskTypes).toEqual(["Task"]);
  });
});
