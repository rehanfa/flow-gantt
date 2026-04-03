export function saveProjectHolidays(project, dates, regions) {
  return { ...project, holidays: { dates, regions } };
}

export function mergeImportedHolidays(project, importedHolidays) {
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
