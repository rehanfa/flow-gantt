export const RETURN_TO_STORAGE_KEY = "ganttflow.auth.returnTo";

export const DEFAULT_SHELL_LOCATION = {
  navPage: "dashboard",
  activePage: "project-dashboard",
  projectId: null,
};

function getStorage(storage) {
  if (storage) return storage;
  if (typeof sessionStorage === "undefined") return null;
  return sessionStorage;
}

export function normalizeShellLocation(snapshot = {}) {
  const navPage =
    snapshot.navPage === "projects" || snapshot.navPage === "project" || snapshot.navPage === "dashboard"
      ? snapshot.navPage
      : DEFAULT_SHELL_LOCATION.navPage;

  return {
    navPage,
    activePage: typeof snapshot.activePage === "string" && snapshot.activePage
      ? snapshot.activePage
      : DEFAULT_SHELL_LOCATION.activePage,
    projectId: snapshot.projectId ?? null,
  };
}

export function writeReturnTo(snapshot, storage) {
  const store = getStorage(storage);
  if (!store) return normalizeShellLocation(snapshot);
  const normalized = normalizeShellLocation(snapshot);
  store.setItem(RETURN_TO_STORAGE_KEY, JSON.stringify(normalized));
  return normalized;
}

export function readReturnTo(storage) {
  const store = getStorage(storage);
  if (!store) return null;
  try {
    const raw = store.getItem(RETURN_TO_STORAGE_KEY);
    if (!raw) return null;
    return normalizeShellLocation(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function clearReturnTo(storage) {
  const store = getStorage(storage);
  if (!store) return;
  store.removeItem(RETURN_TO_STORAGE_KEY);
}

/**
 * Resolve a return-to snapshot against the current project list.
 * Missing project ids fall back to the default dashboard location.
 */
export function resolveShellLocation(snapshot, projects = []) {
  const normalized = normalizeShellLocation(snapshot || DEFAULT_SHELL_LOCATION);

  if (normalized.navPage !== "project" || !normalized.projectId) {
    if (normalized.navPage === "project") return { ...DEFAULT_SHELL_LOCATION };
    return {
      ...normalized,
      projectId: null,
      activePage: normalized.navPage === "dashboard" || normalized.navPage === "projects"
        ? DEFAULT_SHELL_LOCATION.activePage
        : normalized.activePage,
    };
  }

  const project = projects.find((p) => p?.id === normalized.projectId) || null;
  if (!project) return { ...DEFAULT_SHELL_LOCATION };

  return {
    navPage: "project",
    activePage: normalized.activePage || "project-dashboard",
    projectId: project.id,
    project,
  };
}
