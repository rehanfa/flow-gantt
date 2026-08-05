import { uid, updateById, deleteById, addChild, normalizeTaskTree } from "../utils/taskTree.js";
import { CAPABILITIES, assertCapability } from "../policy/rbacPolicy.js";

export function deriveProjectGroups(project) {
  const taskGroups = (project.tasks || []).map((task) => task.group).filter(Boolean);
  const groups = project.groups?.length ? project.groups : [...new Set(taskGroups), "General"];
  return groups.filter(Boolean);
}

export function saveTaskToProject({ project, form, modal, parentId, groups, role }) {
  const isEdit = modal?.mode === "edit";
  assertCapability(role, isEdit ? CAPABILITIES.TASK_UPDATE : CAPABILITIES.TASK_CREATE);

  let tasks;
  if (isEdit) tasks = updateById(project.tasks, form.id, () => ({ ...form }));
  else if (modal?.mode === "newChild" && parentId) tasks = addChild(project.tasks, parentId, { ...form, id: "t" + uid() });
  else tasks = [...project.tasks, { ...form, id: "t" + uid() }];

  const updatedProject = { ...project, tasks: normalizeTaskTree(tasks) };
  if (!groups) return updatedProject;

  const updatedGroups = form.group && !groups.includes(form.group) ? [...groups, form.group] : groups;
  return { ...updatedProject, groups: updatedGroups };
}

export function deleteTaskFromProject(project, taskId, role) {
  assertCapability(role, CAPABILITIES.TASK_DELETE);
  return { ...project, tasks: normalizeTaskTree(deleteById(project.tasks, taskId)) };
}

export function reorderTopLevelTasks(project, sourceTaskId, targetTaskId, role) {
  assertCapability(role, CAPABILITIES.TASK_REORDER);
  const tasks = [...project.tasks];
  const fromIndex = tasks.findIndex((task) => task.id === sourceTaskId);
  const toIndex = tasks.findIndex((task) => task.id === targetTaskId);
  if (fromIndex === -1 || toIndex === -1) return project;

  const [movedTask] = tasks.splice(fromIndex, 1);
  tasks.splice(toIndex, 0, movedTask);
  return { ...project, tasks };
}

export function updateProjectTaskById(project, taskId, updater, role) {
  assertCapability(role, CAPABILITIES.TASK_UPDATE);
  return { ...project, tasks: normalizeTaskTree(updateById(project.tasks, taskId, updater)) };
}
