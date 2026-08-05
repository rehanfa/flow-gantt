import { describe, expect, it } from "vitest";
import {
  addImportedMembersToProject,
  buildImportedMembers,
  importTasksToProject,
  mergeImportedMembers,
} from "../../src/domain/services/csvImportService.js";

describe("csvImportService", () => {
  it("builds imported members with generated ids and avatars", () => {
    const members = buildImportedMembers(
      [{ name: "Jane Doe", email: "jane@example.com", role: "Admin" }],
      { createMemberId: () => "m99", pickColor: () => "#123456", role: "owner" }
    );

    expect(members).toEqual([
      {
        id: "m99",
        name: "Jane Doe",
        email: "jane@example.com",
        role: "Admin",
        avatar: "JD",
        color: "#123456",
      },
    ]);
  });

  it("merges imported members and adds them to the project team", () => {
    const existingMembers = [{ id: "m1", name: "Alice", email: "alice@example.com" }];
    const importedMembers = [{ id: "m2", name: "Bob", email: "bob@example.com" }];

    const merged = mergeImportedMembers(existingMembers, importedMembers);
    const project = addImportedMembersToProject({
      project: { members: ["m1"] },
      existingMembers,
      importedMembers,
      role: "owner",
    });

    expect(merged).toHaveLength(2);
    expect(project.members).toEqual(["m1", "m2"]);
  });

  it("imports task rows into project tasks and registers new task types", () => {
    const result = importTasksToProject({
      project: { tasks: [], taskTypes: ["Task"], typeMeta: {} },
      members: [{ id: "m1", name: "Alice Chen" }],
      createTaskId: (() => {
        let id = 0;
        return () => `t${++id}`;
      })(),
      role: "owner",
      rows: [
        {
          "task name": "Parent Task",
          type: "Feature",
          group: "Planning",
          status: "To Do",
          priority: "High",
          "start date": "01/01/2026",
          "end date": "03/01/2026",
          progress: "0",
          description: "Top-level task",
          assignee: "Alice Chen",
          "parent task name": "",
        },
        {
          "task name": "Child Task",
          type: "Task",
          group: "",
          status: "To Do",
          priority: "Normal",
          "start date": "02/01/2026",
          "end date": "03/01/2026",
          progress: "25",
          description: "Child task",
          assignee: "",
          "parent task name": "Parent Task",
        },
      ],
    });

    expect(result.importedCount).toBe(2);
    expect(result.project.tasks).toHaveLength(1);
    expect(result.project.tasks[0].children).toHaveLength(1);
    expect(result.project.taskTypes).toContain("Feature");
    expect(result.project.tasks[0].assigneeId).toBe("m1");
  });

  it("throws when rows are missing a Task Name column", () => {
    expect(() =>
      importTasksToProject({
        project: { tasks: [] },
        members: [],
        createTaskId: () => "t1",
        role: "owner",
        rows: [{ foo: "bar" }],
      })
    ).toThrow(/Task Name/i);
  });
});
