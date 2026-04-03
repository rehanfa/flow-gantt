export const CSV_TEMPLATE_TASKS = [
  "Task Name,Type,Group,Status,Priority,Start Date (DD/MM/YYYY),End Date (DD/MM/YYYY),Progress,Description,Assignee,Parent Task Name",
  "Website Redesign,Epic,Design,In Progress,High,01/01/2026,31/03/2026,40,Full redesign of company website,,",
  "Create wireframes,Task,,To Do,Normal,01/01/2026,10/01/2026,0,Initial wireframes,Alice Chen,Website Redesign",
  "Design mockups,Task,,To Do,Normal,11/01/2026,20/01/2026,0,Hi-fi mockups,Bob Martin,Website Redesign",
].join("\n");

export const CSV_TEMPLATE_MEMBERS = [
  "Name,Email,Role",
  "Alice Chen,alice@company.com,Admin",
  "Bob Martin,bob@company.com,Member",
  "Carol Singh,carol@company.com,Member",
].join("\n");

export const CSV_TEMPLATE_HOLIDAYS = [
  "Date (YYYY-MM-DD),Holiday Name,Region",
  "2026-01-01,New Year's Day,UAE",
  "2026-01-26,Republic Day,India",
  "2026-03-23,Pakistan Day,Pakistan",
  "2026-12-25,Christmas Day,Custom",
].join("\n");
