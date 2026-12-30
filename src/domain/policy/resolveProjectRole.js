import { normalizeProjectRole } from "./rbacPolicy.js";

export function membershipMatchesUser(membership, user) {
  if (!membership || !user) return false;
  const membershipEmail = membership.email ? String(membership.email).toLowerCase() : "";
  const userEmail = user.email ? String(user.email).toLowerCase() : "";
  const emailsDisagree = Boolean(membershipEmail && userEmail && membershipEmail !== userEmail);
  if (membership.userId && user.id && membership.userId === user.id && !emailsDisagree) return true;
  if (membershipEmail && userEmail && membershipEmail === userEmail) return true;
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
