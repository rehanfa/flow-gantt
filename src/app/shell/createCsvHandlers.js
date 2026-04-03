import {
  CSV_TEMPLATE_TASKS,
  CSV_TEMPLATE_MEMBERS,
  CSV_TEMPLATE_HOLIDAYS,
} from "../../domain/constants/csvTemplates.js";
import { TASK_TYPES, TYPE_META } from "../../domain/constants/taskConstants.js";
import { BASE_DATE, toISO, toDisplay, fromDisplay, addWorkingDays } from "../../domain/utils/dateUtils.js";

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
        const lines = ev.target.result.split(/\r?\n/).filter((l) => l.trim());
        if (lines.length < 2) {
          showToast("CSV has no data rows", "error");
          e.target.value = "";
          return;
        }
        const headers = lines[0].split(",").map((h) => h.trim().toLowerCase().replace(/[^a-z0-9]/g, ""));
        const dateIdx = headers.findIndex((h) => h.includes("date"));
        const nameIdx = headers.findIndex((h) => h.includes("name") || h.includes("holiday"));
        const regionIdx = headers.findIndex((h) => h.includes("region"));
        if (dateIdx === -1 || nameIdx === -1) {
          showToast("CSV must have Date and Holiday Name columns", "error");
          e.target.value = "";
          return;
        }
        const newHols = [];
        const newRegs = new Set(target.holidays?.regions || []);
        lines.slice(1).forEach((line) => {
          const cols = line.match(/(".*?"|[^,]+|(?<=,)(?=,)|^(?=,)|(?<=,)$)/g) || line.split(",");
          const clean = cols.map((c) => c.trim().replace(/^"|"$/g, "").replace(/""/g, '"'));
          const date = (clean[dateIdx] || "").trim();
          const name = (clean[nameIdx] || "").trim();
          const region = (regionIdx >= 0 ? (clean[regionIdx] || "").trim() : "Custom") || "Custom";
          if (!date || !name || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
          newHols.push({ date, name, region });
          if (region !== "Custom") newRegs.add(region);
        });
        if (!newHols.length) {
          showToast("No valid rows found", "error");
          e.target.value = "";
          return;
        }
        const existing = target.holidays?.dates || [];
        const merged = [...existing];
        let added = 0;
        newHols.forEach((h) => {
          if (!merged.some((x) => x.date === h.date && x.region === h.region)) {
            merged.push(h);
            added++;
          }
        });
        merged.sort((a, b) => a.date.localeCompare(b.date));
        updateProject({ ...target, holidays: { ...target.holidays, dates: merged, regions: [...newRegs] } });
        showToast(
          `Imported ${added} holiday${added !== 1 ? "s" : ""}${newHols.length - added > 0 ? `, ${newHols.length - added} skipped` : ""}`,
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
          const newMembers = rows
            .filter((r) => r.name)
            .map((r) => ({
              id: "m" + uid(),
              name: r.name,
              email: r.email || "",
              role: r.role || "Member",
              avatar: r.name
                .split(" ")
                .filter(Boolean)
                .map((w) => w[0])
                .join("")
                .slice(0, 2)
                .toUpperCase(),
              color: ["#4f6ee8", "#3b82f6", "#22c55e", "#f97316", "#ec4899", "#8b5cf6", "#14b8a6"][
                Math.floor(Math.random() * 7)
              ],
            }));
          if (!newMembers.length) {
            showToast("No valid members found in CSV", "error");
            e.target.value = "";
            return;
          }

          setMembers((prev) => {
            const byEmail = {};
            prev.forEach((m) => {
              byEmail[m.email || m.id] = m;
            });
            newMembers.forEach((m) => {
              const k = m.email || m.id;
              if (!byEmail[k]) byEmail[k] = m;
            });
            return Object.values(byEmail);
          });

          const existingIds = new Set(target.members || []);
          const allM = [
            ...(members || []),
            ...newMembers.filter((m) => !(members || []).some((e2) => e2.email === m.email)),
          ];
          const byEmail2 = {};
          allM.forEach((m) => {
            if (m.email) byEmail2[m.email] = m;
          });
          const newIds = newMembers
            .map((m) => byEmail2[m.email]?.id || m.id)
            .filter((id) => !existingIds.has(id));
          if (newIds.length) updateProject({ ...target, members: [...(target.members || []), ...newIds] });
          showToast(`${newMembers.length} member${newMembers.length !== 1 ? "s" : ""} imported`, "success");
        } else {
          const firstRow = rows[0];
          if (!("task name" in firstRow)) {
            showToast("CSV must have a 'Task Name' column", "error");
            e.target.value = "";
            return;
          }
          const memberByName = {};
          (members || []).forEach((m) => (memberByName[m.name.toLowerCase()] = m));
          const getDate = (r, key) => r[key] || r[`${key} (dd/mm/yyyy)`] || "";
          const flat = rows
            .filter((r) => r["task name"])
            .map((r) => {
              const sanitizeDate = (s) => {
                if (!s || typeof s !== "string") return null;
                const t = s.trim();
                if (/^\d{4}-\d{2}-\d{2}$/.test(t) && !isNaN(new Date(t))) return t;
                const dm = t.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
                if (dm) {
                  const iso = fromDisplay(t);
                  if (!isNaN(new Date(iso))) return iso;
                }
                const d = new Date(t);
                if (!isNaN(d)) {
                  const y = d.getFullYear();
                  const mo = String(d.getMonth() + 1).padStart(2, "0");
                  const dd = String(d.getDate()).padStart(2, "0");
                  return `${y}-${mo}-${dd}`;
                }
                return null;
              };

              const sd = sanitizeDate(getDate(r, "start date")) || toISO(BASE_DATE);
              const ed = sanitizeDate(getDate(r, "end date")) || addWorkingDays(sd, 4);
              const assignee = memberByName[(r.assignee || "").toLowerCase()] || null;
              return {
                id: "t" + uid(),
                name: r["task name"],
                type: r.type || "Task",
                group: r.group || "General",
                status: r.status || "To Do",
                priority: r.priority || "Normal",
                startDate: sd,
                endDate: ed,
                progress: parseInt(r.progress, 10) || 0,
                description: r.description || "",
                assigneeId: assignee ? assignee.id : "",
                parentName: r["parent task name"] || "",
                children: [],
                createdAt: new Date().toISOString(),
              };
            });

          const byName = {};
          flat.forEach((t) => (byName[t.name] = t));
          const roots = [];
          flat.forEach((t) => {
            if (t.parentName && byName[t.parentName]) byName[t.parentName].children.push(t);
            else roots.push(t);
            delete t.parentName;
          });

          const existingTypes = new Set(target.taskTypes || TASK_TYPES);
          const existingMeta = { ...TYPE_META, ...(target.typeMeta || {}) };
          const newTypes = [];
          flat.forEach((t) => {
            if (t.type && !existingTypes.has(t.type)) {
              existingTypes.add(t.type);
              newTypes.push(t.type);
              if (!existingMeta[t.type]) existingMeta[t.type] = { icon: "✅", color: "#64748b" };
            }
          });

          const mergedTaskTypes = [...(target.taskTypes || TASK_TYPES), ...newTypes];
          updateProject({
            ...target,
            tasks: [...(target.tasks || []), ...roots],
            taskTypes: mergedTaskTypes,
            typeMeta: existingMeta,
          });
          showToast(`${flat.length} task${flat.length !== 1 ? "s" : ""} imported`, "success");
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
