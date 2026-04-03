import {
  addLeaveToMember,
  addMemberToProject,
  appendMember,
  removeLeaveFromMember,
  replaceMemberInList,
} from "../repositories/memberRepository.js";

export function saveMemberForProject({ project, members, member }) {
  const exists = (members || []).some((current) => current.id === member.id);
  return {
    members: exists ? replaceMemberInList(members || [], member) : appendMember(members || [], member),
    project: exists ? project : addMemberToProject(project, member.id),
    exists,
  };
}

export function addLeaveForMember({ members, member, leave }) {
  const updatedMember = addLeaveToMember(member, leave);
  return {
    member: updatedMember,
    members: replaceMemberInList(members || [], updatedMember),
  };
}

export function removeLeaveForMember({ members, member, leaveIndex }) {
  const updatedMember = removeLeaveFromMember(member, leaveIndex);
  return {
    member: updatedMember,
    members: replaceMemberInList(members || [], updatedMember),
  };
}
