import { CAPABILITIES, assertCapability, normalizeProjectRole } from "../policy/rbacPolicy.js";
import {
  appendMembership,
  removeMembershipAt,
  replaceMembershipAt,
} from "../repositories/membershipRepository.js";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export class MembershipError extends Error {
  constructor(message, details = {}) {
    super(message);
    this.name = "MembershipError";
    this.code = details.code || "INVALID";
  }
}

export function normalizeMembershipEmail(email) {
  if (typeof email !== "string") return "";
  return email.trim().toLowerCase();
}

export function membershipFromUser(user, role = "owner") {
  if (!user) return null;
  const email = normalizeMembershipEmail(user.email);
  const userId = typeof user.id === "string" && user.id.trim() ? user.id.trim() : "";
  if (!userId && !email) return null;
  const normalizedRole = normalizeProjectRole(role) || "owner";
  return {
    ...(userId ? { userId } : {}),
    ...(email ? { email } : {}),
    role: normalizedRole,
  };
}

export function listMemberships(project) {
  return [...(project?.memberships || [])];
}

export function ownerCount(memberships) {
  return (memberships || []).filter((entry) => normalizeProjectRole(entry.role) === "owner").length;
}

export function findMembershipIndex(memberships, target = {}) {
  const userId = typeof target.userId === "string" ? target.userId : "";
  const email = normalizeMembershipEmail(target.email);
  return (memberships || []).findIndex((entry) => {
    if (userId && entry.userId && entry.userId === userId) return true;
    if (email && entry.email && normalizeMembershipEmail(entry.email) === email) return true;
    return false;
  });
}

function requireEmail(email) {
  const normalized = normalizeMembershipEmail(email);
  if (!normalized || !EMAIL_RE.test(normalized)) {
    throw new MembershipError("Enter a valid email address.", { code: "INVALID_EMAIL" });
  }
  return normalized;
}

function requireInviteRole(role) {
  const normalized = normalizeProjectRole(role);
  if (!normalized) {
    throw new MembershipError("Role must be owner, editor, or viewer.", { code: "INVALID_ROLE" });
  }
  return normalized;
}

function assertNotLastOwner(memberships, index, nextRole) {
  const current = memberships[index];
  if (!current) return;
  const wasOwner = normalizeProjectRole(current.role) === "owner";
  const staysOwner = nextRole === "owner";
  if (wasOwner && !staysOwner && ownerCount(memberships) <= 1) {
    throw new MembershipError("A project must keep at least one owner.", { code: "LAST_OWNER" });
  }
}

export function inviteUser({ project, email, inviteRole = "viewer", role, resolveUser } = {}) {
  assertCapability(role, CAPABILITIES.MEMBER_MANAGE);
  const normalizedEmail = requireEmail(email);
  const nextRole = requireInviteRole(inviteRole);
  const known = typeof resolveUser === "function" ? resolveUser(normalizedEmail) : null;
  const membership = membershipFromUser(
    { id: known?.id, email: known?.email || normalizedEmail },
    nextRole
  );
  const existing = findMembershipIndex(project?.memberships || [], membership);
  if (existing >= 0) {
    throw new MembershipError("That person already has access to this project.", { code: "DUPLICATE" });
  }
  return appendMembership(project, membership);
}

export function updateRole({ project, target, nextRole, role } = {}) {
  assertCapability(role, CAPABILITIES.MEMBER_MANAGE);
  const memberships = project?.memberships || [];
  const index = findMembershipIndex(memberships, target);
  if (index < 0) {
    throw new MembershipError("Membership not found.", { code: "NOT_FOUND" });
  }
  const normalizedRole = requireInviteRole(nextRole);
  assertNotLastOwner(memberships, index, normalizedRole);
  const current = memberships[index];
  return replaceMembershipAt(project, index, { ...current, role: normalizedRole });
}

export function removeMembership({ project, target, role } = {}) {
  assertCapability(role, CAPABILITIES.MEMBER_MANAGE);
  const memberships = project?.memberships || [];
  const index = findMembershipIndex(memberships, target);
  if (index < 0) {
    throw new MembershipError("Membership not found.", { code: "NOT_FOUND" });
  }
  assertNotLastOwner(memberships, index, null);
  return removeMembershipAt(project, index);
}

/** Promote target to owner and demote the acting owner to editor in one update. */
export function transferOwnership({ project, target, actor, role } = {}) {
  assertCapability(role, CAPABILITIES.MEMBER_MANAGE);
  const promoted = updateRole({ project, target, nextRole: "owner", role });
  const actorIndex = findMembershipIndex(promoted.memberships || [], actor || {});
  if (actorIndex < 0) return promoted;
  const actorEntry = promoted.memberships[actorIndex];
  if (normalizeProjectRole(actorEntry.role) !== "owner") return promoted;
  const actorIsTarget =
    findMembershipIndex([actorEntry], target || {}) === 0;
  if (actorIsTarget) {
    throw new MembershipError("Choose another collaborator to transfer ownership.", { code: "INVALID" });
  }
  return updateRole({
    project: promoted,
    target: actor,
    nextRole: "editor",
    role,
  });
}
