import { describe, expect, it, beforeEach } from "vitest";
import {
  DEFAULT_SHELL_LOCATION,
  RETURN_TO_STORAGE_KEY,
  clearReturnTo,
  normalizeShellLocation,
  readReturnTo,
  resolveShellLocation,
  writeReturnTo,
} from "../../src/features/auth/shellLocation.js";

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem(key) {
      return map.has(key) ? map.get(key) : null;
    },
    setItem(key, value) {
      map.set(key, String(value));
    },
    removeItem(key) {
      map.delete(key);
    },
  };
}

describe("shellLocation", () => {
  let storage;

  beforeEach(() => {
    storage = createMemoryStorage();
  });

  it("normalizes invalid snapshots to dashboard defaults", () => {
    expect(normalizeShellLocation({ navPage: "nope" })).toEqual(DEFAULT_SHELL_LOCATION);
  });

  it("writes and reads return-to snapshots", () => {
    writeReturnTo(
      { navPage: "project", activePage: "tasks", projectId: "p1" },
      storage
    );
    expect(readReturnTo(storage)).toEqual({
      navPage: "project",
      activePage: "tasks",
      projectId: "p1",
    });
    expect(storage.getItem(RETURN_TO_STORAGE_KEY)).toBeTruthy();
  });

  it("clears return-to snapshots", () => {
    writeReturnTo({ navPage: "projects" }, storage);
    clearReturnTo(storage);
    expect(readReturnTo(storage)).toBeNull();
  });

  it("resolves project return-to when the project exists", () => {
    const projects = [{ id: "p1", name: "Atlas" }];
    const resolved = resolveShellLocation(
      { navPage: "project", activePage: "gantt", projectId: "p1" },
      projects
    );
    expect(resolved.navPage).toBe("project");
    expect(resolved.activePage).toBe("gantt");
    expect(resolved.projectId).toBe("p1");
    expect(resolved.project).toEqual(projects[0]);
  });

  it("falls back to dashboard when project is missing", () => {
    expect(
      resolveShellLocation({ navPage: "project", activePage: "tasks", projectId: "missing" }, [])
    ).toEqual(DEFAULT_SHELL_LOCATION);
  });
});
