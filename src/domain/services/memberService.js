import {
  addLeaveToMember,
  addMemberToProject,
  appendMember,
  removeLeaveFromMember,
  removeMemberFromProject,
  replaceMemberInList,
} from "../repositories/memberRepository.js";
import { CAPABILITIES, assertCapability } from "../policy/rbacPolicy.js";

export function saveMemberForProject({ project, members, member, role }) {
  assertCapability(role, CAPABILITIES.MEMBER_MANAGE);
  const exists = (members || []).some((current) => current.id === member.id);
  return {
    members: exists ? replaceMemberInList(members || [], member) : appendMember(members || [], member),
    project: exists ? project : addMemberToProject(project, member.id),
    exists,
  };
}

export function removeMemberForProject({ project, memberId, role }) {
  assertCapability(role, CAPABILITIES.MEMBER_MANAGE);
  return removeMemberFromProject(project, memberId);
}

export function addLeaveForMember({ members, member, leave, role }) {
  assertCapability(role, CAPABILITIES.MEMBER_MANAGE);
  const updatedMember = addLeaveToMember(member, leave);
  return {
    member: updatedMember,
    members: replaceMemberInList(members || [], updatedMember),
  };
}

export function removeLeaveForMember({ members, member, leaveIndex, role }) {
  assertCapability(role, CAPABILITIES.MEMBER_MANAGE);
  const updatedMember = removeLeaveFromMember(member, leaveIndex);
  return {
    member: updatedMember,
    members: replaceMemberInList(members || [], updatedMember),
  };
}
