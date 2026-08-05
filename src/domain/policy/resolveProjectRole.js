import { normalizeProjectRole } from "./rbacPolicy.js";

function membershipMatchesUser(membership, user) {
  if (!membership || !user) return false;
  if (membership.userId && user.id && membership.userId === user.id) return true;
  if (membership.email && user.email && membership.email.toLowerCase() === user.email.toLowerCase()) {
    return true;
  }
  return false;
}

/**
 * Resolve collaboration ProjectRole for a user on a project.
 * Prefer project.memberships; else first valid session.user.roles entry; else viewer.
 */
export function resolveProjectRole({ session, project, user } = {}) {
  const principal = user || session?.user || null;
  const memberships = project?.memberships || [];

  if (principal && memberships.length) {
    const match = memberships.find((membership) => membershipMatchesUser(membership, principal));
    const fromMembership = normalizeProjectRole(match?.role);
    if (fromMembership) return fromMembership;
  }

  const sessionRoles = Array.isArray(principal?.roles) ? principal.roles : [];
  for (const candidate of sessionRoles) {
    const fromSession = normalizeProjectRole(candidate);
    if (fromSession) return fromSession;
  }

  return "viewer";
}
