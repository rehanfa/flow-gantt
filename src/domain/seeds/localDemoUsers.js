/** Local-only demo accounts for RBAC UI testing. Any password works. */
export const LOCAL_DEMO_ROLE_HINTS = Object.freeze([
  { email: "owner@ganttflow.local", role: "owner" },
  { email: "editor@ganttflow.local", role: "editor" },
  { email: "viewer@ganttflow.local", role: "viewer" },
]);

const LOCAL_DEMO_BY_EMAIL = Object.freeze({
  "owner@ganttflow.local": {
    id: "local-user-owner",
    email: "owner@ganttflow.local",
    name: "Demo Owner",
    roles: ["owner"],
  },
  "editor@ganttflow.local": {
    id: "local-user-editor",
    email: "editor@ganttflow.local",
    name: "Demo Editor",
    roles: ["editor"],
  },
  "viewer@ganttflow.local": {
    id: "local-user-viewer",
    email: "viewer@ganttflow.local",
    name: "Demo Viewer",
    roles: ["viewer"],
  },
  "local.user@example.com": {
    id: "local-user-password",
    email: "local.user@example.com",
    name: "Local User",
    roles: ["owner"],
  },
});

/** Memberships for seeded projects — owner/editor/viewer demo users for UI testing. */
export const LOCAL_DEMO_PROJECT_MEMBERSHIPS = Object.freeze([
  { userId: "local-user-owner", email: "owner@ganttflow.local", role: "owner" },
  { userId: "local-user-editor", email: "editor@ganttflow.local", role: "editor" },
  { userId: "local-user-viewer", email: "viewer@ganttflow.local", role: "viewer" },
  { userId: "local-user-password", email: "local.user@example.com", role: "owner" },
  { userId: "local-user-signup", email: "local.user@example.com", role: "owner" },
  { userId: "local-user-google", email: "local.google@example.com", role: "owner" },
  { email: "smoke.user@example.com", role: "owner" },
]);

/**
 * Resolve a local demo user from email (+ optional auth mode).
 * Returns null when the email is not a known demo account.
 */
export function findLocalDemoUser(email, { mode = "signin" } = {}) {
  if (!email || typeof email !== "string") return null;
  const normalized = email.trim().toLowerCase();
  const demo = LOCAL_DEMO_BY_EMAIL[normalized];
  if (!demo) return null;

  if (normalized === "local.user@example.com" && mode === "signup") {
    return { ...demo, id: "local-user-signup" };
  }
  return { ...demo };
}

/**
 * Local identity for any email: known demo accounts keep their ids/roles;
 * unknown emails get a stable per-email id and viewer (deny-by-default).
 */
export function localIdentityFromEmail(email, options = {}) {
  const demo = findLocalDemoUser(email, options);
  if (demo) return { ...demo };
  if (!email || typeof email !== "string") return null;
  const normalized = email.trim().toLowerCase();
  if (!normalized) return null;
  return {
    id: `local-user-${normalized}`,
    email: normalized,
    name: normalized.split("@")[0] || "Local User",
    roles: ["viewer"],
  };
}
