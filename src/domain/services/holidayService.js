import { CAPABILITIES, assertCapability } from "../policy/rbacPolicy.js";

export function saveProjectHolidays(project, dates, regions, role) {
  assertCapability(role, CAPABILITIES.SETTINGS_MANAGE);
  return { ...project, holidays: { dates, regions } };
}

export function parseImportedHolidayCsv(text) {
  const lines = text.split(/\r?\n/).filter((line) => line.trim());
  if (lines.length < 2) throw new Error("CSV has no data rows");

  const headers = lines[0].split(",").map((header) => header.trim().toLowerCase().replace(/[^a-z0-9]/g, ""));
  const dateIdx = headers.findIndex((header) => header.includes("date"));
  const nameIdx = headers.findIndex((header) => header.includes("name") || header.includes("holiday"));
  const regionIdx = headers.findIndex((header) => header.includes("region"));
  if (dateIdx === -1 || nameIdx === -1) throw new Error("CSV must have Date and Holiday Name columns");

  const importedHolidays = [];
  lines.slice(1).forEach((line) => {
    const cols = line.match(/(".*?"|[^,]+|(?<=,)(?=,)|^(?=,)|(?<=,)$)/g) || line.split(",");
    const clean = cols.map((col) => col.trim().replace(/^"|"$/g, "").replace(/""/g, '"'));
    const date = (clean[dateIdx] || "").trim();
    const name = (clean[nameIdx] || "").trim();
    const region = (regionIdx >= 0 ? (clean[regionIdx] || "").trim() : "Custom") || "Custom";
    if (!date || !name || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
    importedHolidays.push({ date, name, region });
  });

  if (!importedHolidays.length) throw new Error("No valid rows found");
  return importedHolidays;
}

export function mergeImportedHolidays(project, importedHolidays, role) {
  assertCapability(role, CAPABILITIES.CSV_IMPORT);
  const existingDates = project.holidays?.dates || [];
  const existingRegions = new Set(project.holidays?.regions || []);
  const mergedDates = [...existingDates];
  let added = 0;

  importedHolidays.forEach((holiday) => {
    if (!mergedDates.some((item) => item.date === holiday.date && item.region === holiday.region)) {
      mergedDates.push(holiday);
      added++;
    }
    if (holiday.region && holiday.region !== "Custom") existingRegions.add(holiday.region);
  });

  mergedDates.sort((a, b) => a.date.localeCompare(b.date));
  return {
    project: { ...project, holidays: { ...project.holidays, dates: mergedDates, regions: [...existingRegions] } },
    added,
  };
}

export function importHolidayCsv(project, text, role) {
  assertCapability(role, CAPABILITIES.CSV_IMPORT);
  const importedHolidays = parseImportedHolidayCsv(text);
  return {
    ...mergeImportedHolidays(project, importedHolidays, role),
    total: importedHolidays.length,
  };
}
