import { BASE_DATE, daysFromBase } from "../../../domain/utils/dateUtils.js";

export const LABEL_W = 220;
export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export const dateAt = (dayOffset) => {
  const d = new Date(BASE_DATE);
  d.setDate(d.getDate() + dayOffset);
  return d;
};

export const firstDayOfMonth = (dayOffset) =>
  daysFromBase(new Date(dateAt(dayOffset).getFullYear(), dateAt(dayOffset).getMonth(), 1));

/** Module-level scroll position memory — persists scroll across tab switches per project (reserved). */
export const ganttScrollMemory = {};

/** Every zoom spans a full year: 365 days, 53 weeks (>= 365 days from any Monday), 12 months. */
export const ZOOM_CONFIG = {
  Day: { blockW: 40, totalBlocks: 365, unit: "day" },
  Week: { blockW: 60, totalBlocks: 53, unit: "week" },
  Month: { blockW: 80, totalBlocks: 12, unit: "month" },
};
