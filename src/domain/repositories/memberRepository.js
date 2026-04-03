export function replaceMemberInList(members, updatedMember) {
  return members.map((member) => (member.id === updatedMember.id ? updatedMember : member));
}

export function appendMember(members, member) {
  return [...members, member];
}

export function addMemberToProject(project, memberId) {
  if ((project.members || []).includes(memberId)) return project;
  return { ...project, members: [...(project.members || []), memberId] };
}

export function removeMemberFromProject(project, memberId) {
  return { ...project, members: (project.members || []).filter((id) => id !== memberId) };
}

export function addLeaveToMember(member, leave) {
  return { ...member, leaves: [...(member.leaves || []), leave] };
}

export function removeLeaveFromMember(member, leaveIndex) {
  return { ...member, leaves: (member.leaves || []).filter((_, index) => index !== leaveIndex) };
}
