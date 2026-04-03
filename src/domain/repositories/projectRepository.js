export function replaceProjectInList(projects, updatedProject) {
  return projects.map((project) => (project.id === updatedProject.id ? updatedProject : project));
}

export function appendProject(projects, project) {
  return [...projects, project];
}

export function removeProjectById(projects, projectId) {
  return projects.filter((project) => project.id !== projectId);
}

export function findProjectById(projects, projectId) {
  return projects.find((project) => project.id === projectId) || null;
}
