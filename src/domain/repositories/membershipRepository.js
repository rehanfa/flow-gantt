export function replaceMemberships(project, memberships) {
  return { ...project, memberships: [...(memberships || [])] };
}

export function appendMembership(project, membership) {
  return replaceMemberships(project, [...(project.memberships || []), membership]);
}

export function replaceMembershipAt(project, index, membership) {
  const next = [...(project.memberships || [])];
  next[index] = membership;
  return replaceMemberships(project, next);
}

export function removeMembershipAt(project, index) {
  return replaceMemberships(
    project,
    (project.memberships || []).filter((_, i) => i !== index)
  );
}
