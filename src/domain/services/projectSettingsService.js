export function applyGroupRenames(tasks, renames) {
  return (tasks || []).map((task) => ({
    ...task,
    group: renames[task.group] != null ? renames[task.group] : task.group,
    children: applyGroupRenames(task.children || [], renames),
  }));
}

export function saveProjectGroups({ project, groups, editing, renames }) {
  const nextGroups = [...groups];
  let finalGroups = nextGroups;
  const nextRenames = { ...renames };

  if (editing !== null) {
    const newValue = editing.value.trim();
    if (newValue) finalGroups = nextGroups.map((groupName, index) => (index === editing.idx ? newValue : groupName));

    const oldName = nextGroups[editing.idx];
    if (oldName && newValue && oldName !== newValue) nextRenames[oldName] = newValue;
  }

  const tasks = Object.keys(nextRenames).length > 0 ? applyGroupRenames(project.tasks, nextRenames) : project.tasks;
  return { ...project, groups: finalGroups, tasks };
}

export function removeProjectGroupAndMoveTasks({ project, groups, groupName, moveTo, renames }) {
  const moveTasks = (tasks) =>
    (tasks || []).map((task) => ({
      ...task,
      group: (task.group || "General") === groupName ? moveTo : task.group,
      children: moveTasks(task.children || []),
    }));

  const nextRenames = { ...renames, [groupName]: moveTo };
  const movedTasks = moveTasks(project.tasks || []);
  const finalTasks = applyGroupRenames(movedTasks, nextRenames);
  const finalGroups = groups.filter((group) => group !== groupName);

  return { ...project, groups: finalGroups, tasks: finalTasks };
}

export function saveProjectTaskTypes(project, types, meta) {
  return { ...project, taskTypes: types, typeMeta: meta };
}

export function removeProjectTaskTypeAndMoveTasks({ project, types, meta, typeName, moveTo }) {
  const moveTasks = (tasks) =>
    (tasks || []).map((task) => ({
      ...task,
      type: task.type === typeName ? moveTo : task.type,
      children: moveTasks(task.children || []),
    }));

  const nextTypes = types.filter((type) => type !== typeName);
  const nextMeta = { ...meta };
  delete nextMeta[typeName];

  return {
    ...project,
    taskTypes: nextTypes,
    typeMeta: nextMeta,
    tasks: moveTasks(project.tasks || []),
  };
}
