import { REGION_HOLIDAYS } from "../constants/holidayConstants.js";

export const BASE_DATE = new Date(2026, 0, 1);
export const WEEK_START_OFFSET = -3;

export const toISO = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export const toDisplay = (iso) => {
  if (!iso || typeof iso !== "string") return "";
  const p = iso.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return p ? `${p[3]}/${p[2]}/${p[1]}` : "";
};

export const fromDisplay = (s) => {
  if (!s || typeof s !== "string") return "";
  const value = s.trim();
  const p = value.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
  if (!p) return value;
  const y = p[3].length === 2 ? "20" + p[3] : p[3];
  return `${y}-${p[2].padStart(2, "0")}-${p[1].padStart(2, "0")}`;
};

export const parseDate = (s) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};

export const isWeekend = (d) => d.getDay() === 0 || d.getDay() === 6;

export function daysFromBase(date) {
  const t = new Date(date);
  t.setHours(0, 0, 0, 0);
  const b = new Date(BASE_DATE);
  b.setHours(0, 0, 0, 0);
  return Math.round((t - b) / 86400000);
}

export const getToday = () => daysFromBase(new Date());

export function workingDaysBetween(startStr, endStr) {
  const start = parseDate(startStr);
  const end = parseDate(endStr);
  let count = 0;
  const d = new Date(start);
  while (d <= end) {
    if (!isWeekend(d)) count++;
    d.setDate(d.getDate() + 1);
  }
  return count;
}

export function addWorkingDays(startStr, n) {
  const d = new Date(parseDate(startStr));
  let added = 0;
  while (added < n) {
    d.setDate(d.getDate() + 1);
    if (!isWeekend(d)) added++;
  }
  return toISO(d);
}

export function addCalendarDays(dateStr, n) {
  const d = new Date(parseDate(dateStr));
  d.setDate(d.getDate() + n);
  return toISO(d);
}

export function taskStartDay(t) {
  if (t.startDate) return daysFromBase(parseDate(t.startDate));
  const start = t.start ?? 0;
  return daysFromBase(new Date(BASE_DATE.getTime() + start * 86400000));
}

export function taskEndDay(t) {
  if (t.endDate) return daysFromBase(parseDate(t.endDate));
  if (t.startDate && t.duration != null) {
    return daysFromBase(parseDate(addWorkingDays(t.startDate, Math.max(1, t.duration) - 1)));
  }
  const start = t.start ?? 0;
  const dur = t.duration ?? 1;
  const startDate = toISO(new Date(BASE_DATE.getTime() + start * 86400000));
  return daysFromBase(parseDate(addWorkingDays(startDate, Math.max(1, dur) - 1)));
}

export const taskCalendarSpan = (t) => Math.max(1, taskEndDay(t) - taskStartDay(t) + 1);

export function monthViewBarWidth(startDay, endDay, blockW) {
  let w = 0;
  for (let d = startDay; d <= endDay; d++) {
    const dt = new Date(BASE_DATE);
    dt.setDate(dt.getDate() + d);
    const daysInMonth = new Date(dt.getFullYear(), dt.getMonth() + 1, 0).getDate();
    w += (1 / daysInMonth) * blockW;
  }
  return w;
}

export function buildHolidaySet(project, member) {
  const dates = new Set();
  const ph = project?.holidays?.dates || [];
  ph.filter((h) => !h.region || h.region === "Custom").forEach((h) => dates.add(h.date));
  if (member?.region && member.region !== "None") {
    ph.filter((h) => h.region === member.region).forEach((h) => dates.add(h.date));
  }
  if (member?.leaves) {
    member.leaves.forEach((lv) => {
      const d = new Date(parseDate(lv.startDate));
      const e = new Date(parseDate(lv.endDate));
      while (d <= e) {
        dates.add(toISO(d));
        d.setDate(d.getDate() + 1);
      }
    });
  }
  return dates;
}

export function countNonWorkingDays(startStr, endStr, holidaySet) {
  if (!startStr || !endStr) return { total: 0, weekends: 0, holidays: 0, leaves: 0 };
  const d = new Date(parseDate(startStr));
  const end = new Date(parseDate(endStr));
  let weekends = 0;
  let holidays = 0;
  while (d <= end) {
    const iso = toISO(d);
    const weekend = isWeekend(d);
    if (weekend) weekends++;
    else if (holidaySet && holidaySet.has(iso)) holidays++;
    d.setDate(d.getDate() + 1);
  }
  return { total: weekends + holidays, weekends, holidays };
}

export function addWorkingDaysWithHolidays(startStr, n, holidaySet) {
  if (n <= 0) return startStr;
  if (!holidaySet || holidaySet.size === 0) return addWorkingDays(startStr, n);
  const d = new Date(parseDate(startStr));
  let added = 0;
  let safety = 0;
  while (added < n && safety < 500) {
    d.setDate(d.getDate() + 1);
    safety++;
    if (!isWeekend(d) && !holidaySet.has(toISO(d))) added++;
  }
  return toISO(d);
}

export function getProjectHolidayDates(project, members) {
  const dates = new Set();
  const ph = project?.holidays?.dates || [];
  ph.forEach((h) => dates.add(h.date));
  const projectMemberIds = new Set(project?.members || []);
  members
    .filter((m) => projectMemberIds.has(m.id) && m.region && m.region !== "None")
    .forEach((m) => {
      (REGION_HOLIDAYS[m.region] || []).forEach((h) => dates.add(h.date));
    });
  return dates;
}
