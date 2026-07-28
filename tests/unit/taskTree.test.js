import { describe, expect, it } from "vitest";
import { collectAll, deleteById, normalizeTaskTree, sortByDate, updateById } from "../../src/domain/utils/taskTree.js";

describe("taskTree", () => {
  it("collectAll returns depth-first flat list including nested children", () => {
    const tree = [
      { id: "a", name: "A", children: [{ id: "b", name: "B", children: [{ id: "c", name: "C", children: [] }] }] },
    ];
    expect(collectAll(tree).map((t) => t.id)).toEqual(["a", "b", "c"]);
  });

  it("collectAll handles empty and nullish", () => {
    expect(collectAll([])).toEqual([]);
    expect(collectAll(null)).toEqual([]);
  });

  it("sortByDate orders by startDate string", () => {
    const tasks = [
      { id: "2", startDate: "2026-02-01" },
      { id: "1", startDate: "2026-01-01" },
    ];
    expect(sortByDate(tasks).map((t) => t.id)).toEqual(["1", "2"]);
  });

  it("normalizeTaskTree rolls parent dates up from sorted children", () => {
    const tasks = [
      {
        id: "p",
        name: "Parent",
        startDate: "2026-06-01",
        endDate: "2026-06-30",
        children: [
          { id: "c1", name: "Late", startDate: "2026-03-01", endDate: "2026-03-10", children: [] },
          { id: "c2", name: "Early", startDate: "2026-01-05", endDate: "2026-01-20", children: [] },
        ],
      },
    ];
    const out = normalizeTaskTree(tasks);
    expect(out[0].startDate).toBe("2026-01-05");
    expect(out[0].endDate).toBe("2026-03-10");
    expect(out[0].children.map((c) => c.id)).toEqual(["c2", "c1"]);
  });

  it("updateById patches a nested task and sets updatedAt", () => {
    const tree = [{ id: "r", children: [{ id: "x", name: "old", children: [] }] }];
    const next = updateById(tree, "x", () => ({ id: "x", name: "new", children: [] }));
    expect(next[0].children[0].name).toBe("new");
    expect(next[0].children[0].updatedAt).toBeDefined();
  });

  it("deleteById removes nested task by id", () => {
    const tree = [{ id: "r", children: [{ id: "x", children: [] }, { id: "y", children: [] }] }];
    const next = deleteById(tree, "x");
    expect(next[0].children.map((c) => c.id)).toEqual(["y"]);
  });
});
