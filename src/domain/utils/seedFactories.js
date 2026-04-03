import { BASE_DATE, addWorkingDays, toISO, workingDaysBetween } from "./dateUtils.js";

let taskSeq = 0;

export function mkItem(
  id,
  name,
  type,
  startDate,
  endDate,
  priority,
  status,
  assigneeId,
  group,
  deps = [],
  progress = 0,
  desc = "",
  children = []
) {
  const duration = workingDaysBetween(startDate, endDate);
  const createdAt = new Date(Date.now() - taskSeq++ * 60000).toISOString();
  return {
    id,
    name,
    type,
    startDate,
    endDate,
    duration,
    priority,
    status,
    assigneeId,
    group: group || "",
    dependencies: deps,
    progress,
    milestone: type === "Milestone",
    description: desc,
    createdAt,
    children,
  };
}

export function mkItemFromLegacy(id, name, type, startDay, workingDays, ...rest) {
  const startDate = toISO(new Date(BASE_DATE.getTime() + startDay * 86400000));
  const endDate = addWorkingDays(startDate, Math.max(1, workingDays) - 1);
  return mkItem(id, name, type, startDate, endDate, ...rest);
}
