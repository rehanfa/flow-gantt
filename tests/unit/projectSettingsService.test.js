import { describe, expect, it } from "vitest";
import {
  migrateTasksForRemovedGroups,
  removeProjectGroupAndMoveTasks,
  removeProjectTaskTypeAndMoveTasks,
} from "../../src/domain/services/projectSettingsService.js";

describe("migrateTasksForRemovedGroups", () => {
  it("moves tasks when one group is dropped from the list", () => {
    const project = {
      id: "p1",
      groups: ["Planning", "Design", "QA"],
      tasks: [{ id: "t1", name: "Wireframe", group: "Design", children: [] }],
    };
    const next = migrateTasksForRemovedGroups(project, ["Planning", "QA"], "owner");
    expect(next.groups).toEqual(["Planning", "QA"]);
    expect(next.tasks[0].group).toBe("Planning");
  });

  it("handles two removed groups in one save", () => {
    const project = {
      id: "p1",
      groups: ["A", "B", "C"],
      tasks: [
        { id: "t1", name: "a", group: "A", children: [] },
        { id: "t2", name: "b", group: "B", children: [] },
      ],
    };
    const next = migrateTasksForRemovedGroups(project, ["C"], "owner");
    expect(next.groups).toEqual(["C"]);
    expect(next.tasks.map((t) => t.group)).toEqual(["C", "C"]);
  });

  it("returns the same project when no groups were removed", () => {
    const project = {
      id: "p1",
      groups: ["Planning", "QA"],
      tasks: [],
    };
    const next = migrateTasksForRemovedGroups(project, ["Planning", "QA"], "owner");
    expect(next).toBe(project);
  });
});

describe("removeProjectGroupAndMoveTasks", () => {
  it("keeps nested children when merging down to one group", () => {
    const project = {
      id: "p1",
      groups: ["A", "B"],
      tasks: [
        { id: "a1", name: "A1", group: "A", children: [{ id: "a1c", name: "Child", group: "A", children: [] }] },
        { id: "b1", name: "B1", group: "B", children: [] },
      ],
    };
    const next = removeProjectGroupAndMoveTasks({
      project,
      groups: ["A", "B"],
      groupName: "B",
      moveTo: "A",
      renames: {},
      role: "owner",
    });
    expect(next.groups).toEqual(["A"]);
    expect(next.tasks).toHaveLength(2);
    const withKids = next.tasks.find((t) => t.id === "a1");
    expect(withKids?.children?.length).toBe(1);
    expect(withKids?.children[0].id).toBe("a1c");
    expect(next.tasks.find((t) => t.id === "b1")?.group).toBe("A");
  });
});

describe("removeProjectTaskTypeAndMoveTasks", () => {
  it("removes a type from the list and rewrites matching tasks (including nested)", () => {
    const project = {
      id: "p1",
      taskTypes: ["Task", "Spike", "Bug"],
      typeMeta: {
        Task: { icon: "✅", color: "#111" },
        Spike: { icon: "⚑", color: "#222" },
        Bug: { icon: "🐛", color: "#333" },
      },
      tasks: [
        { id: "t1", name: "Root", type: "Spike", children: [{ id: "t1c", name: "Child", type: "Spike", children: [] }] },
        { id: "t2", name: "Other", type: "Bug", children: [] },
      ],
    };
    const next = removeProjectTaskTypeAndMoveTasks({
      project,
      types: project.taskTypes,
      meta: project.typeMeta,
      typeName: "Spike",
      moveTo: "Task",
      role: "owner",
    });
    expect(next.taskTypes).toEqual(["Task", "Bug"]);
    expect(next.typeMeta.Spike).toBeUndefined();
    expect(next.tasks[0].type).toBe("Task");
    expect(next.tasks[0].children[0].type).toBe("Task");
    expect(next.tasks[1].type).toBe("Bug");
  });
});
