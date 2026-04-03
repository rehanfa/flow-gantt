import { PROJECT_COLORS, PROJECT_ICONS, TASK_TYPES, TYPE_META } from "../constants/taskConstants.js";

export const DEFAULT_PROJECT_GROUPS = ["Planning", "Design", "Development", "QA", "Release"];

export function createDefaultProjectForm() {
  return {
    name: "",
    description: "",
    color: PROJECT_COLORS[0],
    icon: PROJECT_ICONS[0],
    groups: [...DEFAULT_PROJECT_GROUPS],
    taskTypes: [...TASK_TYPES],
    typeMeta: { ...TYPE_META },
  };
}

export function buildProjectFromForm({ existingProject, form, createProjectId, createdAt }) {
  const groups = (form.groups || []).length ? form.groups : DEFAULT_PROJECT_GROUPS;
  const taskTypes = (form.taskTypes || []).length ? form.taskTypes : TASK_TYPES;
  const typeMeta = {};
  taskTypes.forEach((type) => {
    typeMeta[type] = TYPE_META[type] || { icon: "✅", color: "#3b82f6" };
  });

  if (existingProject) {
    return { ...existingProject, ...form, groups, taskTypes, typeMeta };
  }

  return {
    id: createProjectId(),
    ...form,
    groups,
    taskTypes,
    typeMeta,
    members: [],
    tasks: [],
    status: "Planning",
    createdAt,
  };
}
