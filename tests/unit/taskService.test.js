import { describe, expect, it } from "vitest";
import { AuthorizationError } from "../../src/domain/policy/rbacPolicy.js";
import {
  deleteTaskFromProject,
  deriveProjectGroups,
  reorderTopLevelTasks,
  saveTaskToProject,
} from "../../src/domain/services/taskService.js";

describe("taskService", () => {
  it("derives project groups from project metadata", () => {
    const groups = deriveProjectGroups({
      groups: ["Planning", "QA"],
      tasks: [{ group: "Planning" }, { group: "Development" }],
    });

    expect(groups).toEqual(["Planning", "QA"]);
  });

  it("saves a new task and adds a missing group", () => {
    const result = saveTaskToProject({
      project: { tasks: [], groups: ["Planning"] },
      form: {
        name: "New Task",
        group: "Ops",
        type: "Task",
        status: "To Do",
        priority: "Normal",
        startDate: "2026-01-01",
        endDate: "2026-01-02",
        progress: 0,
        children: [],
      },
      modal: null,
      groups: ["Planning"],
      role: "owner",
    });

    expect(result.tasks).toHaveLength(1);
    expect(result.groups).toEqual(["Planning", "Ops"]);
  });

  it("reorders and deletes top-level tasks", () => {
    const project = {
      tasks: [
        { id: "t1", name: "One", children: [] },
        { id: "t2", name: "Two", children: [] },
      ],
    };

    const reordered = reorderTopLevelTasks(project, "t1", "t2", "editor");
    expect(reordered.tasks.map((task) => task.id)).toEqual(["t2", "t1"]);

    const deleted = deleteTaskFromProject(reordered, "t2", "editor");
    expect(deleted.tasks.map((task) => task.id)).toEqual(["t1"]);
  });

  it("rejects viewer task mutations", () => {
    expect(() =>
      saveTaskToProject({
        project: { tasks: [], groups: ["Planning"] },
        form: { name: "X", group: "Planning", children: [] },
        modal: null,
        groups: ["Planning"],
        role: "viewer",
      })
    ).toThrow(AuthorizationError);
  });
});
