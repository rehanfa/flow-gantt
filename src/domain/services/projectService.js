import { PROJECT_COLORS, PROJECT_ICONS, TASK_TYPES, TYPE_META } from "../constants/taskConstants.js";
import {
  appendProject,
  removeProjectById,
  replaceProjectInList,
} from "../repositories/projectRepository.js";
import { CAPABILITIES, assertCapability } from "../policy/rbacPolicy.js";
import { membershipFromUser } from "./membershipService.js";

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

export function buildProjectFromForm({ existingProject, form, createProjectId, createdAt, role, actor }) {
  if (existingProject) {
    assertCapability(role, CAPABILITIES.PROJECT_UPDATE);
  } else {
    assertCapability(role, CAPABILITIES.PROJECT_CREATE);
  }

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
    memberships: (() => {
      const creator = membershipFromUser(actor, "owner");
      return creator ? [creator] : [];
    })(),
    tasks: [],
    status: "Planning",
    createdAt,
  };
}

export function appendAuthorizedProject(projects, project, role) {
  assertCapability(role, CAPABILITIES.PROJECT_CREATE);
  return appendProject(projects, project);
}

export function replaceAuthorizedProject(projects, updatedProject, role) {
  assertCapability(role, CAPABILITIES.PROJECT_UPDATE);
  return replaceProjectInList(projects, updatedProject);
}

export function removeAuthorizedProject(projects, projectId, role) {
  assertCapability(role, CAPABILITIES.PROJECT_DELETE);
  return removeProjectById(projects, projectId);
}
