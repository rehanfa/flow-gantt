import { buildHolidaySet, parseDate, isWeekend, toISO } from "../utils/dateUtils.js";

export function countTaskWorkingDays({ project, member, startDate, endDate }) {
  const holidaySet = buildHolidaySet(project, member);
  let count = 1;
  const currentDate = new Date(parseDate(startDate));
  const finalDate = new Date(parseDate(endDate));

  while (currentDate < finalDate) {
    currentDate.setDate(currentDate.getDate() + 1);
    if (!isWeekend(currentDate) && !holidaySet.has(toISO(currentDate))) count++;
  }

  return Math.max(1, count);
}
