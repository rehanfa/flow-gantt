export const PROJECT_ROLES = Object.freeze(["owner", "editor", "viewer"]);

export const CAPABILITIES = Object.freeze({
  PROJECT_READ: "project.read",
  PROJECT_CREATE: "project.create",
  PROJECT_UPDATE: "project.update",
  PROJECT_DELETE: "project.delete",
  TASK_CREATE: "task.create",
  TASK_UPDATE: "task.update",
  TASK_DELETE: "task.delete",
  TASK_REORDER: "task.reorder",
  SETTINGS_MANAGE: "settings.manage",
  MEMBER_MANAGE: "member.manage",
  CSV_IMPORT: "csv.import",
  CSV_EXPORT: "csv.export",
});

const ALL_CAPABILITIES = Object.freeze(Object.values(CAPABILITIES));

const ROLE_CAPABILITIES = Object.freeze({
  owner: new Set(ALL_CAPABILITIES),
  editor: new Set([
    CAPABILITIES.PROJECT_READ,
    CAPABILITIES.PROJECT_CREATE,
    CAPABILITIES.PROJECT_UPDATE,
    CAPABILITIES.TASK_CREATE,
    CAPABILITIES.TASK_UPDATE,
    CAPABILITIES.TASK_DELETE,
    CAPABILITIES.TASK_REORDER,
    CAPABILITIES.SETTINGS_MANAGE,
    CAPABILITIES.CSV_IMPORT,
    CAPABILITIES.CSV_EXPORT,
  ]),
  viewer: new Set([CAPABILITIES.PROJECT_READ, CAPABILITIES.CSV_EXPORT]),
});

export class AuthorizationError extends Error {
  constructor(message, details = {}) {
    super(message);
    this.name = "AuthorizationError";
    this.code = details.code || "FORBIDDEN";
    this.capability = details.capability || null;
    this.role = details.role || null;
  }
}

export function normalizeProjectRole(role) {
  if (typeof role !== "string") return null;
  const normalized = role.trim().toLowerCase();
  return PROJECT_ROLES.includes(normalized) ? normalized : null;
}

export function can(role, capability) {
  const normalizedRole = normalizeProjectRole(role);
  if (!normalizedRole || !capability) return false;
  return ROLE_CAPABILITIES[normalizedRole]?.has(capability) === true;
}

export function assertCapability(role, capability) {
  if (can(role, capability)) return true;
  const normalizedRole = normalizeProjectRole(role) || role || "unknown";
  throw new AuthorizationError(
    `Role "${normalizedRole}" is not allowed to perform "${capability}".`,
    { code: "FORBIDDEN", capability, role: normalizedRole }
  );
}

export function listCapabilitiesForRole(role) {
  const normalizedRole = normalizeProjectRole(role);
  if (!normalizedRole) return [];
  return [...ROLE_CAPABILITIES[normalizedRole]];
}
