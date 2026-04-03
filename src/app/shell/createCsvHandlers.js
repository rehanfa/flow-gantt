import {
  CSV_TEMPLATE_TASKS,
  CSV_TEMPLATE_MEMBERS,
  CSV_TEMPLATE_HOLIDAYS,
} from "../../domain/constants/csvTemplates.js";
import { toDisplay } from "../../domain/utils/dateUtils.js";
import { importHolidayCsv } from "../../domain/services/holidayService.js";
import {
  addImportedMembersToProject,
  buildImportedMembers,
  importTasksToProject,
  mergeImportedMembers,
} from "../../domain/services/csvImportService.js";

function tasksToCSV(tasks, members) {
  const memberMap = {};
  (members || []).forEach((m) => (memberMap[m.id] = m));
  const rows = [];
  const walk = (items, parentName = "") => {
    items.forEach((t) => {
      const assignee = memberMap[t.assigneeId];
      const assigneeName = assignee ? assignee.name : "";
      const group = parentName ? "" : t.group || "";
      rows.push([
        `"${(t.name || "").replace(/"/g, '""')}"`,
        t.type || "Task",
        group,
        t.status || "To Do",
        t.priority || "Normal",
        toDisplay(t.startDate || ""),
        toDisplay(t.endDate || ""),
        t.progress || 0,
        `"${(t.description || "").replace(/"/g, '""')}"`,
        `"${assigneeName.replace(/"/g, '""')}"`,
        `"${parentName.replace(/"/g, '""')}"`,
      ]);
      if (t.children && t.children.length) walk(t.children, t.name || "");
    });
  };
  walk(tasks);
  const header = [
    "Task Name",
    "Type",
    "Group",
    "Status",
    "Priority",
    "Start Date (DD/MM/YYYY)",
    "End Date (DD/MM/YYYY)",
    "Progress",
    "Description",
    "Assignee",
    "Parent Task Name",
  ];
  return [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
}

function membersToCSV(members) {
  const header = ["Name", "Email", "Role"];
  const rows = (members || []).map((m) => [
    `"${(m.name || "").replace(/"/g, '""')}"`,
    `"${(m.email || "").replace(/"/g, '""')}"`,
    m.role || "Member",
  ]);
  return [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
}

function holidaysToCSV(holidays) {
  const header = ["Date (YYYY-MM-DD)", "Holiday Name", "Region"];
  const rows = (holidays || []).map((h) => [
    h.date || "",
    `"${(h.name || "").replace(/"/g, '""')}"`,
    h.region || "Custom",
  ]);
  return [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
}

function downloadCSV(filename, csv) {
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function parseCsvRows(text) {
  const clean = text.replace(/^\ufeff/, "");
  const lines = clean.split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) return { headers: [], rows: [] };
  const headers = lines[0]
    .split(",")
    .map((h) => h.trim().toLowerCase().replace(/^"|"$/g, ""));
  const parseRow = (line) => {
    const cols = [];
    let cur = "";
    let inQ = false;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (c === '"') inQ = !inQ;
      else if (c === "," && !inQ) {
        cols.push(cur.trim());
        cur = "";
      } else cur += c;
    }
    cols.push(cur.trim());
    return cols;
  };
  const get = (cols, i) => (i >= 0 ? (cols[i] || "").replace(/^"|"$/g, "").trim() : "");
  const rows = lines
    .slice(1)
    .map((line) => {
      const cols = parseRow(line);
      const obj = {};
      headers.forEach((h, i) => (obj[h] = get(cols, i)));
      return obj;
    })
    .filter((r) => Object.values(r).some((v) => v));
  return { headers, rows };
}

export function createCsvHandlers({
  activeProject,
  members,
  setMembers,
  updateProject,
  showToast,
  uid,
}) {
  const exportTasks = (project) => {
    const target = project || activeProject;
    downloadCSV(
      `${target.name.replace(/\s+/g, "-")}-tasks.csv`,
      tasksToCSV(target.tasks || [], members)
    );
  };

  const exportMembers = (project) => {
    const target = project || activeProject;
    if (members?.length) {
      downloadCSV(`${target.name.replace(/\s+/g, "-")}-members.csv`, membersToCSV(members));
    }
  };

  const templateTasks = () => downloadCSV("tasks-template.csv", CSV_TEMPLATE_TASKS);
  const templateMembers = () => downloadCSV("members-template.csv", CSV_TEMPLATE_MEMBERS);

  const exportHolidays = (project) => {
    const target = project || activeProject;
    const hols = target.holidays?.dates || [];
    if (hols.length) {
      downloadCSV(`${target.name.replace(/\s+/g, "-")}-holidays.csv`, holidaysToCSV(hols));
    }
  };

  const templateHolidays = () => downloadCSV("holidays-template.csv", CSV_TEMPLATE_HOLIDAYS);

  const importHolidays = (project, e) => {
    const target = project || activeProject;
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const { project: updatedProject, added, total } = importHolidayCsv(target, ev.target.result);
        updateProject(updatedProject);
        showToast(
          `Imported ${added} holiday${added !== 1 ? "s" : ""}${total - added > 0 ? `, ${total - added} skipped` : ""}`,
          added > 0 ? "success" : "error"
        );
      } catch (err) {
        showToast("Failed to parse CSV: " + err.message, "error");
      }
      e.target.value = "";
    };
    reader.readAsText(file);
  };

  const importCsv = (project, e, forceType) => {
    const target = project || activeProject;
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const { rows, headers } = parseCsvRows(ev.target.result);
        if (!rows.length) {
          showToast("CSV has no data rows", "error");
          e.target.value = "";
          return;
        }
        const isMembersFile =
          forceType === "members" ||
          (forceType !== "tasks" &&
            headers.includes("email") &&
            headers.includes("name") &&
            !headers.includes("task name"));

        if (isMembersFile) {
          const newMembers = buildImportedMembers(rows, {
            createMemberId: () => "m" + uid(),
            pickColor: () =>
              ["#4f6ee8", "#3b82f6", "#22c55e", "#f97316", "#ec4899", "#8b5cf6", "#14b8a6"][
                Math.floor(Math.random() * 7)
              ],
          });
          if (!newMembers.length) {
            showToast("No valid members found in CSV", "error");
            e.target.value = "";
            return;
          }

          setMembers((prev) => mergeImportedMembers(prev, newMembers));
          updateProject(addImportedMembersToProject({ project: target, existingMembers: members, importedMembers: newMembers }));
          showToast(`${newMembers.length} member${newMembers.length !== 1 ? "s" : ""} imported`, "success");
        } else {
          const { project: updatedProject, importedCount } = importTasksToProject({
            project: target,
            rows,
            members,
            createTaskId: () => "t" + uid(),
          });
          updateProject(updatedProject);
          showToast(`${importedCount} task${importedCount !== 1 ? "s" : ""} imported`, "success");
        }
      } catch (err) {
        showToast("Failed to parse CSV: " + err.message, "error");
      }
      e.target.value = "";
    };
    reader.readAsText(file);
  };

  return {
    exportTasks,
    exportMembers,
    templateTasks,
    templateMembers,
    exportHolidays,
    templateHolidays,
    importHolidays,
    importCsv,
  };
}
