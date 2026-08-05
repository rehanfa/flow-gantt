import { TASK_TYPES, TYPE_META } from "../constants/taskConstants.js";
import { BASE_DATE, toISO, fromDisplay, addWorkingDays } from "../utils/dateUtils.js";
import { CAPABILITIES, assertCapability } from "../policy/rbacPolicy.js";

function buildAvatar(name) {
  return name
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function sanitizeImportedDate(value) {
  if (!value || typeof value !== "string") return null;
  const trimmed = value.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed) && !isNaN(new Date(trimmed))) return trimmed;

  const displayMatch = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
  if (displayMatch) {
    const iso = fromDisplay(trimmed);
    if (!isNaN(new Date(iso))) return iso;
  }

  const parsed = new Date(trimmed);
  if (isNaN(parsed)) return null;

  const year = parsed.getFullYear();
  const month = String(parsed.getMonth() + 1).padStart(2, "0");
  const day = String(parsed.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function buildImportedMembers(rows, { createMemberId, pickColor, role }) {
  assertCapability(role, CAPABILITIES.CSV_IMPORT);
  return rows
    .filter((row) => row.name)
    .map((row) => ({
      id: createMemberId(),
      name: row.name,
      email: row.email || "",
      role: row.role || "Member",
      avatar: buildAvatar(row.name),
      color: pickColor(),
    }));
}

export function mergeImportedMembers(existingMembers, importedMembers) {
  const membersByEmailOrId = {};
  (existingMembers || []).forEach((member) => {
    membersByEmailOrId[member.email || member.id] = member;
  });
  importedMembers.forEach((member) => {
    const key = member.email || member.id;
    if (!membersByEmailOrId[key]) membersByEmailOrId[key] = member;
  });
  return Object.values(membersByEmailOrId);
}

export function addImportedMembersToProject({ project, existingMembers, importedMembers, role }) {
  assertCapability(role, CAPABILITIES.CSV_IMPORT);
  const existingIds = new Set(project.members || []);
  const allMembers = [
    ...(existingMembers || []),
    ...importedMembers.filter((member) => !(existingMembers || []).some((existing) => existing.email === member.email)),
  ];
  const membersByEmail = {};
  allMembers.forEach((member) => {
    if (member.email) membersByEmail[member.email] = member;
  });

  const importedIds = importedMembers
    .map((member) => membersByEmail[member.email]?.id || member.id)
    .filter((id) => !existingIds.has(id));

  if (!importedIds.length) return project;
  return { ...project, members: [...(project.members || []), ...importedIds] };
}

export function importTasksToProject({ project, rows, members, createTaskId, role }) {
  assertCapability(role, CAPABILITIES.CSV_IMPORT);
  const firstRow = rows[0];
  if (!("task name" in firstRow)) throw new Error("CSV must have a 'Task Name' column");

  const memberByName = {};
  (members || []).forEach((member) => {
    memberByName[member.name.toLowerCase()] = member;
  });

  const getDate = (row, key) => row[key] || row[`${key} (dd/mm/yyyy)`] || "";
  const importedTasks = rows
    .filter((row) => row["task name"])
    .map((row) => {
      const startDate = sanitizeImportedDate(getDate(row, "start date")) || toISO(BASE_DATE);
      const endDate = sanitizeImportedDate(getDate(row, "end date")) || addWorkingDays(startDate, 4);
      const assignee = memberByName[(row.assignee || "").toLowerCase()] || null;

      return {
        id: createTaskId(),
        name: row["task name"],
        type: row.type || "Task",
        group: row.group || "General",
        status: row.status || "To Do",
        priority: row.priority || "Normal",
        startDate,
        endDate,
        progress: parseInt(row.progress, 10) || 0,
        description: row.description || "",
        assigneeId: assignee ? assignee.id : "",
        parentName: row["parent task name"] || "",
        children: [],
        createdAt: new Date().toISOString(),
      };
    });

  const tasksByName = {};
  importedTasks.forEach((task) => {
    tasksByName[task.name] = task;
  });

  const rootTasks = [];
  importedTasks.forEach((task) => {
    if (task.parentName && tasksByName[task.parentName]) tasksByName[task.parentName].children.push(task);
    else rootTasks.push(task);
    delete task.parentName;
  });

  const existingTypes = new Set(project.taskTypes || TASK_TYPES);
  const existingMeta = { ...TYPE_META, ...(project.typeMeta || {}) };
  const newTypes = [];
  importedTasks.forEach((task) => {
    if (task.type && !existingTypes.has(task.type)) {
      existingTypes.add(task.type);
      newTypes.push(task.type);
      if (!existingMeta[task.type]) existingMeta[task.type] = { icon: "✅", color: "#64748b" };
    }
  });

  return {
    project: {
      ...project,
      tasks: [...(project.tasks || []), ...rootTasks],
      taskTypes: [...(project.taskTypes || TASK_TYPES), ...newTypes],
      typeMeta: existingMeta,
    },
    importedCount: importedTasks.length,
  };
}
