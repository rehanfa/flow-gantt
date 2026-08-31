import React, { useEffect, useMemo, useRef, useState } from "react";
import { useTheme, useToast } from "../../../hooks/contexts.js";
import { TASK_TYPES, TYPE_META } from "../../../domain/constants/taskConstants.js";
import { REGION_COLORS, REGION_HOLIDAYS } from "../../../domain/constants/holidayConstants.js";
import { CSV_TEMPLATE_HOLIDAYS } from "../../../domain/constants/csvTemplates.js";
import { toISO } from "../../../domain/utils/dateUtils.js";
import { collectAll } from "../../../domain/utils/taskTree.js";
import { saveProjectHolidays } from "../../../domain/services/holidayService.js";
import {
  removeProjectGroupAndMoveTasks,
  removeProjectTaskTypeAndMoveTasks,
  saveProjectGroups,
  saveProjectTaskTypes,
} from "../../../domain/services/projectSettingsService.js";
import { useCapabilities } from "../../auth/useCapabilities.js";
import { guardedProps } from "../../auth/capabilityUi.js";
import { CAPABILITIES } from "../../../domain/policy/rbacPolicy.js";
import { runAuthorized } from "../../auth/runAuthorized.js";
import { mkIS } from "../viewStyles.js";

function countDescendantsInTree(children) {
  let n = 0;
  for (const c of children || []) {
    n += 1 + countDescendantsInTree(c.children);
  }
  return n;
}

/** Top-level roots per group (matches Task / Gantt / Split group row counts). */
function topLevelTasksByGroup(topLevelTasks) {
  const counts = {};
  for (const t of topLevelTasks || []) {
    const g = t.group || "General";
    counts[g] = (counts[g] || 0) + 1;
  }
  return counts;
}

/** All nodes under each top-level root’s section (for remove confirmation). */
function sectionNodeCountsByGroup(topLevelTasks) {
  const counts = {};
  for (const t of topLevelTasks || []) {
    const g = t.group || "General";
    counts[g] = (counts[g] || 0) + 1 + countDescendantsInTree(t.children);
  }
  return counts;
}

function applyConfirmGroupRemoval(project, groupsList, confirmRemove, renamesObj, role) {
  const { idx, moveTo } = confirmRemove;
  const name = groupsList[idx];
  const newGroups = groupsList.filter((_, i) => i !== idx);
  renamesObj[name] = moveTo;
  return {
    nextProject: removeProjectGroupAndMoveTasks({
      project,
      groups: groupsList,
      groupName: name,
      moveTo,
      renames: renamesObj,
      role,
    }),
    newGroups,
  };
}

const TYPE_ICONS = ["✅", "⚡", "📖", "◎", "🐛", "⚑", "◆", "🔧", "📌", "🎯", "🚀", "💡", "🔥", "⭐", "🏷️", "📋"];
const TYPE_COLORS = ["#3b82f6", "#8b5cf6", "#10b981", "#64748b", "#ef4444", "#f59e0b", "#ec4899", "#1d4ed8", "#6d28d9", "#047857", "#334155", "#b91c1c", "#b45309", "#9d174d", "#0369a1", "#065f46", "#4f46e5", "#0f766e"];

function downloadCSV(filename, csv) {
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function holidaysToCSV(holidays) {
  const header = ["Date (YYYY-MM-DD)", "Holiday Name", "Region"];
  const rows = (holidays || []).map((h) => [h.date || "", `"${(h.name || "").replace(/"/g, '""')}"`, h.region || "Custom"]);
  return [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
}

function mergePresetIntoHolidays(prev, preset) {
  const merged = [...prev];
  let added = 0;
  for (const p of preset) {
    if (!merged.some((h) => h.date === p.date && h.region === p.region)) {
      merged.push(p);
      added++;
    }
  }
  merged.sort((a, b) => a.date.localeCompare(b.date));
  return { merged, added };
}

export function ManageHolidaysInline({ project, onUpdateProject }) {
  const th = useTheme();
  const tIS = mkIS(th);
  const showToast = useToast();
  const { role, can } = useCapabilities(project);
  const canManageSettings = can(CAPABILITIES.SETTINGS_MANAGE);
  const canImportCsv = can(CAPABILITIES.CSV_IMPORT);
  const settingsGuard = guardedProps({ allowed: canManageSettings, mode: "disable", actionLabel: "manage settings" });
  const [holidays, setHolidays] = useState(project.holidays?.dates || []);
  const [dirty, setDirty] = useState(false);
  const [regions, setRegions] = useState(() => {
    const saved = project.holidays?.regions;
    if (saved && saved.length) return saved;
    const fromHols = [...new Set((project.holidays?.dates || []).map((h) => h.region || "Custom").filter((r) => r !== "Custom"))];
    return fromHols.length ? fromHols : [];
  });
  const [activeTab, setActiveTab] = useState("Custom");
  const [newRegionName, setNewRegionName] = useState("");
  const [showAddRegion, setShowAddRegion] = useState(false);
  const [newH, setNewH] = useState({ date: toISO(new Date()), name: "" });
  const [editIdx, setEditIdx] = useState(null);
  const [editVal, setEditVal] = useState({ name: "", date: "" });
  const REGION_PALETTE = ["#3b82f6", "#f97316", "#22c55e", "#8b5cf6", "#ec4899", "#14b8a6", "#f59e0b", "#ef4444", "#6366f1", "#0ea5e9"];
  const regionColor = (r) => {
    if (REGION_COLORS[r]) return REGION_COLORS[r];
    let h = 0;
    for (let i = 0; i < r.length; i++) h = (h * 31 + r.charCodeAt(i)) % REGION_PALETTE.length;
    return REGION_PALETTE[h];
  };
  const allTabs = ["Custom", ...regions];
  const save = () => {
    if (!canManageSettings) return;
    const next = runAuthorized(
      () => saveProjectHolidays(project, holidays, regions, role),
      (err) => showToast(err.message || "You do not have permission for this action.", "error")
    );
    if (!next) return;
    onUpdateProject(next);
    showToast("Holidays saved", "success");
    setDirty(false);
  };
  const resetHolidays = () => {
    setHolidays(project.holidays?.dates || []);
    setRegions(project.holidays?.regions || []);
    setDirty(false);
    setEditIdx(null);
  };
  const tabHolidays = useMemo(() => holidays.map((h, i) => ({ ...h, _idx: i })).filter((h) => (h.region || "Custom") === activeTab), [holidays, activeTab]);
  const addHoliday = () => {
    if (!canManageSettings || !newH.date || !newH.name.trim()) return;
    if (holidays.some((h) => h.date === newH.date && (h.region || "Custom") === activeTab)) {
      showToast("This date is already added for this region", "error");
      return;
    }
    setHolidays((h) => [...h, { date: newH.date, name: newH.name.trim(), region: activeTab }].sort((a, b) => a.date.localeCompare(b.date)));
    setNewH({ date: toISO(new Date()), name: "" });
    setDirty(true);
  };
  const loadPreset = (r) => {
    if (!canManageSettings || !r || r === "None") return;
    const currentYear = new Date().getFullYear();
    const preset = (REGION_HOLIDAYS[r] || []).filter((h) => parseInt(h.date.slice(0, 4)) >= currentYear).map((h) => ({ date: h.date, name: h.name, region: r }));
    let addedForToast = 0;
    setHolidays((prev) => {
      const { merged, added } = mergePresetIntoHolidays(prev, preset);
      addedForToast = added;
      return merged;
    });
    setRegions((prev) => (prev.includes(r) ? prev : [...prev, r]));
    setDirty(true);
    setTimeout(() => {
      showToast(`Loaded ${addedForToast} new holidays from ${r}`, "success");
      setActiveTab(r);
    }, 0);
  };
  const addRegion = () => {
    if (!canManageSettings) return;
    const n = newRegionName.trim();
    if (!n || allTabs.includes(n)) return;
    setRegions((r) => [...r, n]);
    setNewRegionName("");
    setShowAddRegion(false);
    setActiveTab(n);
    setDirty(true);
  };
  const removeRegion = (name) => {
    if (!canManageSettings) return;
    setHolidays((h) => h.filter((x) => (x.region || "Custom") !== name));
    setRegions((r) => r.filter((x) => x !== name));
    if (activeTab === name) setActiveTab("Custom");
    setDirty(true);
  };
  const startEdit = (i) => { if (!canManageSettings) return; setEditIdx(i); setEditVal({ name: holidays[i].name, date: holidays[i].date }); };
  const commitEdit = () => {
    if (!canManageSettings || !editVal.name.trim() || !editVal.date) return;
    setHolidays((prev) => prev.map((h, i) => i === editIdx ? { ...h, name: editVal.name.trim(), date: editVal.date } : h).sort((a, b) => a.date.localeCompare(b.date)));
    setEditIdx(null);
    setDirty(true);
  };
  const removeHoliday = (i) => { if (!canManageSettings) return; setHolidays((h) => h.filter((_, j) => j !== i)); setDirty(true); if (editIdx === i) setEditIdx(null); };
  const fmtDate = (s) => { try { const d = new Date(s + "T00:00:00"); return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }); } catch { return s; } };
  const isPresetRegion = (r) => ["UAE", "India", "Pakistan"].includes(r);
  const importRef = useRef(null);
  const handleExport = () => { const name = (project.name || "project").replace(/\s+/g, "-"); downloadCSV(`${name}-holidays.csv`, holidaysToCSV(holidays)); };
  const handleImport = (e) => {
    if (!canImportCsv) { e.target.value = ""; return; }
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const lines = ev.target.result.split(/\r?\n/).filter((l) => l.trim());
        if (lines.length < 2) { showToast("CSV has no data rows", "error"); e.target.value = ""; return; }
        const headers = lines[0].split(",").map((h) => h.trim().toLowerCase().replace(/[^a-z0-9]/g, ""));
        const dateIdx = headers.findIndex((h) => h.includes("date"));
        const nameIdx = headers.findIndex((h) => h.includes("name") || h.includes("holiday"));
        const regionIdx = headers.findIndex((h) => h.includes("region"));
        if (dateIdx === -1 || nameIdx === -1) { showToast("CSV must have Date and Holiday Name columns", "error"); e.target.value = ""; return; }
        const newHols = [];
        const newRegs = new Set(regions);
        lines.slice(1).forEach((line) => {
          const cols = line.match(/(".*?"|[^,]+|(?<=,)(?=,)|^(?=,)|(?<=,)$)/g) || line.split(",");
          const clean = cols.map((c) => c.trim().replace(/^"|"$/g, "").replace(/""/g, '"'));
          const date = (clean[dateIdx] || "").trim();
          const name = (clean[nameIdx] || "").trim();
          const region = (regionIdx >= 0 ? (clean[regionIdx] || "").trim() : "Custom") || "Custom";
          if (!date || !name) return;
          if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
          newHols.push({ date, name, region });
          if (region !== "Custom") newRegs.add(region);
        });
        if (!newHols.length) { showToast("No valid holiday rows found", "error"); e.target.value = ""; return; }
        setHolidays((prev) => {
          const merged = [...prev];
          let added = 0;
          newHols.forEach((h) => { if (!merged.some((x) => x.date === h.date && x.region === h.region)) { merged.push(h); added++; } });
          showToast(`Imported ${added} holiday${added !== 1 ? "s" : ""}${newHols.length - added > 0 ? `, ${newHols.length - added} skipped (duplicate)` : ""}`, added > 0 ? "success" : "error");
          return merged.sort((a, b) => a.date.localeCompare(b.date));
        });
        setRegions([...newRegs]);
        setDirty(true);
      } catch (err) {
        showToast("Failed to parse CSV: " + err.message, "error");
      }
      e.target.value = "";
    };
    reader.readAsText(file);
  };

  return (
    <div style={{ flex: 1, overflowY: "auto", padding: "24px 28px", background: th.cardBg }}>
      <div style={{ maxWidth: 680 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
          <div>
            <h2 style={{ fontSize: 16, fontWeight: 700, color: th.textPrimary, margin: 0 }}>Holidays & Leaves</h2>
            <p style={{ fontSize: 12, color: th.textMuted, marginTop: 3, marginBottom: 0 }}>Manage holidays per region. <strong style={{ color: th.textPrimary }}>Custom</strong> holidays apply to all members regardless of region.</p>
          </div>
          <div style={{ display: "flex", gap: 6, alignItems: "center", flexShrink: 0 }}>
            {canImportCsv && (
              <>
                <input ref={importRef} type="file" accept=".csv" data-testid="holiday-csv-import-input" style={{ display: "none" }} onChange={handleImport} />
                <button onClick={() => downloadCSV("holidays-template.csv", CSV_TEMPLATE_HOLIDAYS)} title="Download CSV template" className="btn-ghost" style={{ display: "flex", alignItems: "center", gap: 4, padding: "6px 10px", borderRadius: 7, border: `1px solid ${th.border}`, background: "none", color: th.textMuted, cursor: "pointer", fontSize: 11, fontWeight: 500 }}>Template</button>
                <button onClick={() => importRef.current?.click()} className="btn-ghost" style={{ display: "flex", alignItems: "center", gap: 4, padding: "6px 10px", borderRadius: 7, border: `1px solid ${th.border}`, background: "none", color: th.textMuted, cursor: "pointer", fontSize: 11, fontWeight: 500 }}>Import</button>
              </>
            )}
            <button onClick={handleExport} disabled={!holidays.length} className="btn-ghost" style={{ display: "flex", alignItems: "center", gap: 4, padding: "6px 10px", borderRadius: 7, border: `1px solid ${th.border}`, background: "none", color: holidays.length ? th.textMuted : th.textFaint, cursor: holidays.length ? "pointer" : "not-allowed", fontSize: 11, fontWeight: 500, opacity: holidays.length ? 1 : 0.5 }}>Export</button>
            <button type="button" title={settingsGuard.title} disabled={settingsGuard.disabled || !dirty} onClick={save} style={{ padding: "6px 14px", borderRadius: 9, border: "none", background: dirty && !settingsGuard.disabled ? th.accent : th.border, color: dirty && !settingsGuard.disabled ? "#fff" : th.textMuted, cursor: dirty && !settingsGuard.disabled ? "pointer" : "default", fontSize: 12, fontWeight: 600, opacity: settingsGuard.disabled ? 0.55 : 1 }}>{dirty ? "Save Changes" : "Saved"}</button>
          </div>
        </div>

        {dirty && <div style={{ fontSize: 11, color: th.accent, background: th.accent + "12", border: `1px solid ${th.accent}30`, borderRadius: 7, padding: "5px 12px", marginBottom: 16, display: "inline-flex", alignItems: "center", gap: 8 }}>Unsaved changes - not yet applied to Gantt<button onClick={resetHolidays} style={{ background: "none", border: `1px solid ${th.accent}40`, borderRadius: 5, color: th.accent, cursor: "pointer", fontSize: 10, fontWeight: 600, padding: "1px 8px", lineHeight: "16px" }}>Reset</button></div>}

        <div style={{ display: "flex", alignItems: "center", gap: 0, marginTop: dirty ? 0 : 16, marginBottom: 20, borderBottom: `1px solid ${th.border}`, overflowX: "auto", paddingBottom: 0 }} className="tab-scroll-row">
          {allTabs.map((r) => {
            const active = activeTab === r;
            const rc = regionColor(r);
            const count = holidays.filter((h) => (h.region || "Custom") === r).length;
            return (
              <button key={r} onClick={() => setActiveTab(r)} style={{ display: "flex", alignItems: "center", gap: 6, padding: "9px 16px", border: "none", borderBottom: active ? `2px solid ${rc}` : "2px solid transparent", background: "none", color: active ? rc : th.textMuted, cursor: "pointer", fontSize: 12, fontWeight: active ? 700 : 400, whiteSpace: "nowrap", flexShrink: 0, marginBottom: -1 }}>
                {r}
                {count > 0 && <span style={{ fontSize: 9, fontWeight: 700, padding: "1px 5px", borderRadius: 8, background: active ? rc + "20" : th.border, color: active ? rc : th.textFaint }}>{count}</span>}
                {r !== "Custom" && r !== "UAE" && r !== "India" && r !== "Pakistan" && <span title={settingsGuard.title} onClick={(e) => { e.stopPropagation(); if (!canManageSettings) return; removeRegion(r); }} style={{ marginLeft: 2, opacity: canManageSettings ? 0.5 : 0.25, fontSize: 11, lineHeight: 1, cursor: canManageSettings ? "pointer" : "not-allowed", display: "flex", alignItems: "center" }}>×</span>}
              </button>
            );
          })}
          {!showAddRegion && <button type="button" title={settingsGuard.title} disabled={settingsGuard.disabled} onClick={() => setShowAddRegion(true)} style={{ display: "flex", alignItems: "center", gap: 5, padding: "9px 12px", border: "none", borderBottom: "2px solid transparent", background: "none", color: th.textFaint, cursor: settingsGuard.disabled ? "not-allowed" : "pointer", fontSize: 11, fontWeight: 500, whiteSpace: "nowrap", flexShrink: 0, marginBottom: -1, opacity: settingsGuard.disabled ? 0.55 : 1 }} className="btn-ghost">Add Region</button>}
          {showAddRegion && canManageSettings && <div style={{ display: "flex", alignItems: "center", gap: 5, padding: "5px 8px", flexShrink: 0 }}><input autoFocus value={newRegionName} onChange={(e) => setNewRegionName(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") addRegion(); if (e.key === "Escape") { setShowAddRegion(false); setNewRegionName(""); } }} placeholder="Region name…" style={{ ...tIS, height: 28, fontSize: 12, width: 130, padding: "4px 8px" }} /><button onClick={addRegion} disabled={!newRegionName.trim() || allTabs.includes(newRegionName.trim())} style={{ height: 28, padding: "0 10px", borderRadius: 7, border: "none", background: newRegionName.trim() && !allTabs.includes(newRegionName.trim()) ? th.accent : th.border, color: "#fff", cursor: "pointer", fontSize: 11, fontWeight: 600, flexShrink: 0 }}>Add</button><button onClick={() => { setShowAddRegion(false); setNewRegionName(""); }} style={{ height: 28, width: 28, borderRadius: 7, border: `1px solid ${th.border}`, background: "none", color: th.textMuted, cursor: "pointer", fontSize: 13, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>✕</button></div>}
        </div>

        <div>
          {activeTab === "Custom" && <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 12px", borderRadius: 8, background: th.night ? "rgba(139,92,246,0.08)" : "rgba(139,92,246,0.06)", border: "1px solid rgba(139,92,246,0.18)", marginBottom: 16 }}><span style={{ fontSize: 11, color: "#8b5cf6", fontWeight: 500 }}>Custom holidays are shared across <strong>all members</strong>, regardless of their region.</span></div>}
          {activeTab !== "Custom" && isPresetRegion(activeTab) && <div style={{ padding: "10px 14px", borderRadius: 10, border: `1px solid ${th.border}`, background: th.night ? "rgba(255,255,255,0.02)" : th.panelBg, marginBottom: 16, display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}><span style={{ fontSize: 11, color: th.textMuted, fontWeight: 500 }}>Load pre-built {activeTab} holidays:</span><button type="button" title={settingsGuard.title} disabled={settingsGuard.disabled} onClick={() => loadPreset(activeTab)} style={{ padding: "5px 14px", borderRadius: 8, border: `1px solid ${regionColor(activeTab)}40`, background: regionColor(activeTab) + "12", color: regionColor(activeTab), cursor: settingsGuard.disabled ? "not-allowed" : "pointer", fontSize: 11, fontWeight: 600, opacity: settingsGuard.disabled ? 0.55 : 1 }}>Load {(REGION_HOLIDAYS[activeTab] || []).length} {activeTab} Holidays</button><span style={{ fontSize: 10, color: th.textFaint }}>Duplicates will be skipped.</span></div>}

          {tabHolidays.length === 0 ? <div style={{ fontSize: 12, color: th.textFaint, padding: "28px 0", textAlign: "center", border: `1px dashed ${th.border}`, borderRadius: 10, marginBottom: 16 }}>{activeTab === "Custom" ? "No custom holidays yet. Add one below - it will apply to all members." : `No holidays for ${activeTab} yet.${isPresetRegion(activeTab) ? " Load the preset above or add manually." : ""}`}</div> : <div style={{ borderRadius: 10, border: `1px solid ${regionColor(activeTab)}25`, overflow: "hidden", marginBottom: 16 }}>{tabHolidays.map((h) => { const isEditing = editIdx === h._idx; return <div key={h._idx} style={{ borderBottom: `1px solid ${th.border}22` }}>{isEditing ? <div style={{ padding: "8px 12px", display: "flex", flexDirection: "column", gap: 6 }}><div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}><input type="date" value={editVal.date} onChange={(e) => setEditVal((v) => ({ ...v, date: e.target.value }))} style={{ ...tIS, height: 30, fontSize: 12, flexShrink: 0 }} /><input value={editVal.name} onChange={(e) => setEditVal((v) => ({ ...v, name: e.target.value }))} onKeyDown={(e) => e.key === "Enter" && commitEdit()} placeholder="Holiday name…" style={{ ...tIS, flex: 1, minWidth: 120, height: 30, fontSize: 12 }} /></div><div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}><button onClick={() => setEditIdx(null)} style={{ padding: "3px 10px", borderRadius: 6, border: `1px solid ${th.border}`, background: "none", color: th.textMuted, cursor: "pointer", fontSize: 11 }}>Cancel</button><button onClick={commitEdit} style={{ padding: "3px 10px", borderRadius: 6, border: "none", background: th.accent, color: "#fff", cursor: "pointer", fontSize: 11, fontWeight: 600 }}>Done</button></div></div> : <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 12px" }}><div style={{ flex: 1, minWidth: 0 }}><span style={{ fontSize: 12, fontWeight: 500, color: th.textPrimary }}>{h.name}</span></div><span style={{ fontSize: 10, color: th.textFaint, flexShrink: 0, whiteSpace: "nowrap" }}>{fmtDate(h.date)}</span><button type="button" title={settingsGuard.title} disabled={settingsGuard.disabled} onClick={() => startEdit(h._idx)} style={{ background: "none", border: `1px solid ${th.border}`, color: th.textMuted, cursor: settingsGuard.disabled ? "not-allowed" : "pointer", fontSize: 10, padding: "2px 7px", borderRadius: 5, flexShrink: 0, opacity: settingsGuard.disabled ? 0.55 : 1 }} className="btn-ghost">Edit</button><button type="button" title={settingsGuard.title} disabled={settingsGuard.disabled} onClick={() => removeHoliday(h._idx)} style={{ background: "none", border: "none", color: th.textFaint, cursor: settingsGuard.disabled ? "not-allowed" : "pointer", fontSize: 14, padding: "2px 4px", borderRadius: 4, flexShrink: 0, lineHeight: 1, opacity: settingsGuard.disabled ? 0.55 : 1 }} className="btn-ghost">✕</button></div>}</div>; })}</div>}

          <div style={{ padding: "14px", borderRadius: 10, border: `1px dashed ${th.border}`, background: th.night ? "rgba(255,255,255,0.01)" : "rgba(0,0,0,0.01)" }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: th.textMuted, textTransform: "uppercase", letterSpacing: 0.7, marginBottom: 10 }}>Add to {activeTab === "Custom" ? "Custom (all members)" : activeTab}</div>
            <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
              <input type="date" value={newH.date} disabled={!canManageSettings} onChange={(e) => setNewH((v) => ({ ...v, date: e.target.value }))} style={{ ...tIS, height: 34, fontSize: 12, flexShrink: 0, opacity: canManageSettings ? 1 : 0.55 }} />
              <input value={newH.name} disabled={!canManageSettings} onChange={(e) => setNewH((v) => ({ ...v, name: e.target.value }))} placeholder="Holiday name…" onKeyDown={(e) => e.key === "Enter" && addHoliday()} title={settingsGuard.title} style={{ ...tIS, flex: 1, minWidth: 140, height: 34, fontSize: 12, opacity: canManageSettings ? 1 : 0.55 }} />
              <button type="button" title={settingsGuard.title} onClick={addHoliday} disabled={settingsGuard.disabled || !newH.name.trim()} style={{ padding: "0 18px", height: 34, borderRadius: 8, border: "none", background: !settingsGuard.disabled && newH.name.trim() ? regionColor(activeTab) : th.border, color: "#fff", cursor: !settingsGuard.disabled && newH.name.trim() ? "pointer" : "not-allowed", fontSize: 12, fontWeight: 600, flexShrink: 0, opacity: settingsGuard.disabled ? 0.55 : 1 }}>+ Add</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ManageGroupsInline({ project, onUpdateProject }) {
  const th = useTheme();
  const showToast = useToast();
  const { role, can } = useCapabilities(project);
  const canManageSettings = can(CAPABILITIES.SETTINGS_MANAGE);
  const settingsGuard = guardedProps({ allowed: canManageSettings, mode: "disable", actionLabel: "manage settings" });
  const tIS = mkIS(th);
  const [groups, setGroups] = useState(project.groups || ["General"]);
  const [newName, setNewName] = useState("");
  const [editing, setEditing] = useState(null);
  const [dirty, setDirty] = useState(false);
  const renamesRef = useRef({});
  useEffect(() => { renamesRef.current = {}; }, []);
  const { topLevelTaskCounts, sectionTaskCounts } = useMemo(() => {
    const tasks = project.tasks || [];
    return { topLevelTaskCounts: topLevelTasksByGroup(tasks), sectionTaskCounts: sectionNodeCountsByGroup(tasks) };
  }, [project.tasks]);
  const save = (grpsOverride) => {
    if (!canManageSettings) return;
    let proj = project;
    let grps = grpsOverride ?? groups;
    let ed = editing;
    const next = runAuthorized(() => {
      if (confirmRemove) {
        const { nextProject, newGroups } = applyConfirmGroupRemoval(project, groups, confirmRemove, renamesRef.current, role);
        proj = nextProject;
        grps = grpsOverride ?? newGroups;
        setGroups(newGroups);
        setConfirmRemove(null);
        setEditing(null);
        ed = null;
      }
      return saveProjectGroups({ project: proj, groups: grps, editing: ed, renames: renamesRef.current, role });
    }, (err) => showToast(err.message || "You do not have permission for this action.", "error"));
    if (!next) return;
    onUpdateProject(next);
    showToast("Groups saved", "success");
    setDirty(false);
  };
  const commitEdit = (idx) => {
    if (!canManageSettings || !editing || editing.idx !== idx) return;
    const val = editing.value.trim();
    const oldName = groups[idx];
    if (oldName && val && oldName !== val) renamesRef.current[oldName] = val;
    if (val) { setGroups((g) => g.map((x, i) => i === idx ? val : x)); setDirty(true); }
    setEditing(null);
  };
  const [confirmRemove, setConfirmRemove] = useState(null);
  const addGroup = () => { if (!canManageSettings) return; const n = newName.trim(); if (!n || groups.includes(n)) return; setGroups((g) => [...g, n]); setNewName(""); setDirty(true); };
  const removeGroup = (idx) => {
    if (!canManageSettings || groups.length <= 1) return;
    const name = groups[idx];
    const hasTasks = (topLevelTaskCounts[name] || 0) > 0;
    if (hasTasks) {
      setEditing(null);
      const defaultTarget = groups.find((_, i) => i !== idx) || groups[0];
      setConfirmRemove({ idx, moveTo: defaultTarget });
    } else {
      setGroups((g) => g.filter((_, i) => i !== idx));
      setDirty(true);
    }
  };
  const confirmRemoveGroup = () => {
    if (!canManageSettings || !confirmRemove) return;
    const { moveTo } = confirmRemove;
    const result = runAuthorized(
      () => applyConfirmGroupRemoval(project, groups, confirmRemove, renamesRef.current, role),
      (err) => showToast(err.message || "You do not have permission for this action.", "error")
    );
    if (!result) return;
    setGroups(result.newGroups);
    setConfirmRemove(null);
    setEditing(null);
    onUpdateProject(result.nextProject);
    showToast(`Group removed, tasks moved to "${moveTo}"`, "success");
    setDirty(false);
  };
  const resetGroups = () => { setGroups(project.groups || ["General"]); renamesRef.current = {}; setEditing(null); setDirty(false); };
  const move = (idx, dir) => { if (!canManageSettings) return; const next = [...groups]; const swap = idx + dir; if (swap < 0 || swap >= next.length) return; [next[idx], next[swap]] = [next[swap], next[idx]]; setGroups(next); setDirty(true); };

  return (
    <div style={{ flex: 1, overflowY: "auto", padding: "24px 28px", background: th.cardBg }}>
      <div style={{ maxWidth: 520 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
          <div><h2 style={{ fontSize: 16, fontWeight: 700, color: th.textPrimary, margin: 0 }}>Task Groups</h2><p style={{ fontSize: 12, color: th.textMuted, marginTop: 3, marginBottom: 0 }}>Reorder, rename or remove groups. Tasks move with their group.</p></div>
          <button type="button" title={settingsGuard.title} disabled={settingsGuard.disabled || !dirty} onClick={() => save()} style={{ padding: "8px 18px", borderRadius: 9, border: "none", background: dirty && !settingsGuard.disabled ? th.accent : th.border, color: dirty && !settingsGuard.disabled ? "#fff" : th.textMuted, cursor: dirty && !settingsGuard.disabled ? "pointer" : "default", fontSize: 12, fontWeight: 600, opacity: settingsGuard.disabled ? 0.55 : 1 }}>{dirty ? "Save Changes" : "Saved"}</button>
        </div>
        {dirty && <div style={{ fontSize: 11, color: th.accent, background: th.accent + "12", border: `1px solid ${th.accent}30`, borderRadius: 7, padding: "5px 12px", marginBottom: 16, display: "inline-flex", alignItems: "center", gap: 8 }}>Unsaved changes<button onClick={resetGroups} style={{ background: "none", border: `1px solid ${th.accent}40`, borderRadius: 5, color: th.accent, cursor: "pointer", fontSize: 10, fontWeight: 600, padding: "1px 8px", lineHeight: "16px" }}>Reset</button></div>}

        <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 20, marginTop: dirty ? 0 : 16 }}>
          {groups.map((g, i) => {
            const count = topLevelTaskCounts[g] || 0;
            const isEditing = editing?.idx === i;
            return (
              <React.Fragment key={i}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", borderRadius: 12, border: `1px solid ${isEditing ? th.accent : th.border}`, background: isEditing ? th.accent + "08" : th.night ? "rgba(255,255,255,0.025)" : th.panelBg || "#f9fafb" }}>
                  <div style={{ display: "flex", flexDirection: "column", gap: 2, flexShrink: 0 }}>
                    <button type="button" title={settingsGuard.title} onClick={() => move(i, -1)} className="btn-ghost" style={{ background: "none", border: "none", color: i === 0 || !canManageSettings ? th.textFaint : th.textMuted, cursor: i === 0 || !canManageSettings ? "not-allowed" : "pointer", fontSize: 9, padding: "1px 4px", lineHeight: 1, borderRadius: 3 }} disabled={settingsGuard.disabled || i === 0}>▲</button>
                    <button type="button" title={settingsGuard.title} onClick={() => move(i, 1)} className="btn-ghost" style={{ background: "none", border: "none", color: i === groups.length - 1 || !canManageSettings ? th.textFaint : th.textMuted, cursor: i === groups.length - 1 || !canManageSettings ? "not-allowed" : "pointer", fontSize: 9, padding: "1px 4px", lineHeight: 1, borderRadius: 3 }} disabled={settingsGuard.disabled || i === groups.length - 1}>▼</button>
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    {isEditing ? <input autoFocus value={editing.value} onChange={(e) => setEditing((v) => ({ ...v, value: e.target.value }))} onBlur={() => commitEdit(i)} onKeyDown={(e) => { if (e.key === "Enter") commitEdit(i); if (e.key === "Escape") setEditing(null); }} style={{ ...tIS, width: "100%", height: 30, fontSize: 13, padding: "4px 8px" }} /> : <div style={{ display: "flex", alignItems: "center", gap: 8 }}><span style={{ fontSize: 13, color: th.textPrimary, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{g}</span>{count > 0 && <span style={{ fontSize: 10, fontWeight: 600, color: th.textFaint, background: th.night ? "rgba(255,255,255,0.07)" : th.border, padding: "1px 7px", borderRadius: 10, flexShrink: 0, whiteSpace: "nowrap" }}>{count} task{count !== 1 ? "s" : ""}</span>}</div>}
                  </div>
                  {!isEditing && <button type="button" title={settingsGuard.title} disabled={settingsGuard.disabled} onClick={() => setEditing({ idx: i, value: g })} className="btn-ghost" style={{ background: "none", border: `1px solid ${th.border}`, color: th.textMuted, cursor: settingsGuard.disabled ? "not-allowed" : "pointer", fontSize: 11, padding: "4px 9px", borderRadius: 7, flexShrink: 0, opacity: settingsGuard.disabled ? 0.55 : 1 }}>Rename</button>}
                  {isEditing && <button onClick={() => commitEdit(i)} style={{ background: th.accent, border: "none", color: "#fff", cursor: "pointer", fontSize: 11, padding: "4px 10px", borderRadius: 7, flexShrink: 0, fontWeight: 600 }}>Done</button>}
                  <button type="button" title={settingsGuard.title} onClick={() => removeGroup(i)} className="btn-ghost" disabled={settingsGuard.disabled || groups.length <= 1} style={{ background: "none", border: `1px solid ${groups.length <= 1 || !canManageSettings ? "transparent" : "#fecaca"}`, color: groups.length <= 1 || !canManageSettings ? th.textFaint : "#ef4444", cursor: groups.length <= 1 || !canManageSettings ? "not-allowed" : "pointer", fontSize: 11, padding: "4px 9px", borderRadius: 7, flexShrink: 0, opacity: groups.length <= 1 || !canManageSettings ? 0.4 : 1 }}>Remove</button>
                </div>

                {confirmRemove?.idx === i && <div style={{ padding: "12px 16px", borderTop: "1px solid #fecaca", background: "#fef2f2", borderRadius: "0 0 12px 12px" }}><div style={{ fontSize: 12, fontWeight: 600, color: "#dc2626", marginBottom: 8 }}>Move {sectionTaskCounts[g] || 0} task{(sectionTaskCounts[g] || 0) !== 1 ? "s" : ""} from "{g}" to:</div><div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}><select value={confirmRemove.moveTo} onChange={(e) => setConfirmRemove((v) => ({ ...v, moveTo: e.target.value }))} style={{ ...tIS, flex: 1, minWidth: 120, height: 32, fontSize: 12, background: "#fff" }}>{groups.filter((_, gi) => gi !== i).map((grp) => <option key={grp} value={grp}>{grp}</option>)}</select><button onClick={confirmRemoveGroup} style={{ padding: "4px 14px", height: 32, borderRadius: 7, border: "none", background: "#ef4444", color: "#fff", cursor: "pointer", fontSize: 12, fontWeight: 600, flexShrink: 0 }}>Confirm Remove</button><button onClick={() => setConfirmRemove(null)} style={{ padding: "4px 10px", height: 32, borderRadius: 7, border: "1px solid #fecaca", background: "none", color: "#dc2626", cursor: "pointer", fontSize: 12, flexShrink: 0 }}>Cancel</button></div></div>}
              </React.Fragment>
            );
          })}
        </div>

        <div style={{ borderRadius: 12, border: `1px dashed ${th.border}`, background: th.night ? "rgba(255,255,255,0.02)" : "rgba(0,0,0,0.01)", padding: "16px" }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: th.textMuted, textTransform: "uppercase", letterSpacing: 0.7, marginBottom: 12 }}>Add New Group</div>
          <div style={{ display: "flex", gap: 8 }}>
            <input value={newName} disabled={!canManageSettings} title={settingsGuard.title} onChange={(e) => setNewName(e.target.value)} placeholder="e.g. Design, Backend, Release…" onKeyDown={(e) => e.key === "Enter" && addGroup()} style={{ ...tIS, flex: 1, height: 36, fontSize: 13, opacity: canManageSettings ? 1 : 0.55 }} />
            <button type="button" data-testid="settings-add-group" title={settingsGuard.title} onClick={addGroup} disabled={settingsGuard.disabled || !newName.trim() || groups.includes(newName.trim())} style={{ padding: "0 18px", height: 36, borderRadius: 8, border: "none", background: !settingsGuard.disabled && newName.trim() && !groups.includes(newName.trim()) ? th.accent : th.border, color: "#fff", cursor: !settingsGuard.disabled && newName.trim() && !groups.includes(newName.trim()) ? "pointer" : "not-allowed", fontSize: 12, fontWeight: 600, flexShrink: 0, opacity: settingsGuard.disabled ? 0.55 : 1 }}>+ Add</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ManageTypesInline({ project, onUpdateProject }) {
  const th = useTheme();
  const tIS = mkIS(th);
  const showToast = useToast();
  const { role, can } = useCapabilities(project);
  const canManageSettings = can(CAPABILITIES.SETTINGS_MANAGE);
  const settingsGuard = guardedProps({ allowed: canManageSettings, mode: "disable", actionLabel: "manage settings" });
  const [types, setTypes] = useState(project.taskTypes || ["Epic", "Story", "Task", "Subtask", "Bug", "Spike", "Milestone"]);
  const [meta, setMeta] = useState(project.typeMeta || TYPE_META);
  const [newType, setNewType] = useState({ name: "", icon: "🔧", color: "#3b82f6" });
  const [dirty, setDirty] = useState(false);
  const updateMeta = (name, key, val) => { if (!canManageSettings) return; setMeta((m) => ({ ...m, [name]: { ...m[name], [key]: val } })); setDirty(true); };
  const resetTypes = () => { setTypes(project.taskTypes || TASK_TYPES); setMeta(project.typeMeta || TYPE_META); setDirty(false); };
  const addType = () => {
    if (!canManageSettings) return;
    const n = newType.name.trim();
    if (!n || types.includes(n)) return;
    setTypes((t) => [...t, n]);
    setMeta((m) => ({ ...m, [n]: { icon: newType.icon, color: newType.color } }));
    setNewType({ name: "", icon: "🔧", color: "#3b82f6" });
    setDirty(true);
  };
  const [confirmRemoveType, setConfirmRemoveType] = useState(null);
  const removeType = (idx) => {
    if (!canManageSettings) return;
    const name = types[idx];
    if (["Task", "Epic", "Story", "Bug", "Milestone"].includes(name)) return;
    const hasTasks = collectAll(project.tasks || []).some((t) => t.type === name);
    if (hasTasks) {
      const defaultTarget = types.find((_, i) => i !== idx && !["Task", "Epic", "Story", "Bug", "Milestone"].includes(types[i])) || types.find((_, i) => i !== idx) || "Task";
      setConfirmRemoveType({ idx, moveTo: defaultTarget });
    } else {
      setTypes((t) => t.filter((_, i) => i !== idx));
      setMeta((m) => { const next = { ...m }; delete next[name]; return next; });
      setDirty(true);
    }
  };
  const confirmRemoveTypeAction = () => {
    if (!canManageSettings || !confirmRemoveType) return;
    const { idx, moveTo } = confirmRemoveType;
    const name = types[idx];
    const newTypes = types.filter((_, i) => i !== idx);
    const updatedProject = runAuthorized(
      () => removeProjectTaskTypeAndMoveTasks({ project, types, meta, typeName: name, moveTo, role }),
      (err) => showToast(err.message || "You do not have permission for this action.", "error")
    );
    if (!updatedProject) return;
    setTypes(newTypes);
    setMeta(updatedProject.typeMeta);
    setConfirmRemoveType(null);
    onUpdateProject(updatedProject);
    showToast(`Type removed, tasks moved to "${moveTo}"`, "success");
    setDirty(false);
  };
  const save = () => {
    if (!canManageSettings) return;
    const next = runAuthorized(
      () => saveProjectTaskTypes(project, types, meta, role),
      (err) => showToast(err.message || "You do not have permission for this action.", "error")
    );
    if (!next) return;
    onUpdateProject(next);
    showToast("Task types saved", "success");
    setDirty(false);
  };
  const ColorPicker = ({ value, onChange }) => <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>{TYPE_COLORS.map((c) => <button key={c} type="button" title={settingsGuard.title} disabled={settingsGuard.disabled} onClick={() => onChange(c)} style={{ width: 22, height: 22, borderRadius: 6, background: c, flexShrink: 0, border: `2px solid ${value === c ? (th.night ? "#fff" : c) : "transparent"}`, outline: value === c ? `2px solid ${c}` : "none", outlineOffset: 2, cursor: settingsGuard.disabled ? "not-allowed" : "pointer", transform: value === c ? "scale(1.15)" : "scale(1)", transition: "all .1s", opacity: settingsGuard.disabled ? 0.55 : 1 }} />)}</div>;

  return (
    <div style={{ flex: 1, overflowY: "auto", padding: "24px 28px", background: th.cardBg }}>
      <div style={{ maxWidth: 620 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
          <div><h2 style={{ fontSize: 16, fontWeight: 700, color: th.textPrimary, margin: 0 }}>Task Types</h2><p style={{ fontSize: 12, color: th.textMuted, marginTop: 3, marginBottom: 0 }}>Customise the icon and colour for each task type in this project.</p></div>
          <button type="button" title={settingsGuard.title} disabled={settingsGuard.disabled || !dirty} onClick={save} style={{ padding: "8px 18px", borderRadius: 9, border: "none", background: dirty && !settingsGuard.disabled ? th.accent : th.border, color: dirty && !settingsGuard.disabled ? "#fff" : th.textMuted, cursor: dirty && !settingsGuard.disabled ? "pointer" : "default", fontSize: 12, fontWeight: 600, opacity: settingsGuard.disabled ? 0.55 : 1 }}>{dirty ? "Save Changes" : "Saved"}</button>
        </div>
        {dirty && <div style={{ fontSize: 11, color: th.accent, background: th.accent + "12", border: `1px solid ${th.accent}30`, borderRadius: 7, padding: "5px 12px", marginBottom: 16, display: "inline-flex", alignItems: "center", gap: 8 }}>Unsaved changes<button onClick={resetTypes} style={{ background: "none", border: `1px solid ${th.accent}40`, borderRadius: 5, color: th.accent, cursor: "pointer", fontSize: 10, fontWeight: 600, padding: "1px 8px", lineHeight: "16px" }}>Reset</button></div>}

        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 20, marginTop: dirty ? 0 : 16 }}>
          {types.map((name, i) => {
            const m = meta[name] || { icon: "✅", color: "#3b82f6" };
            const isCore = ["Task", "Epic", "Story", "Bug", "Milestone"].includes(name);
            return (
              <div key={name + i} style={{ borderRadius: 12, border: `1px solid ${th.border}`, background: th.night ? "rgba(255,255,255,0.025)" : th.panelBg || "#f9fafb", overflow: "hidden" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 16px", borderBottom: `1px solid ${th.border}44` }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700, letterSpacing: 0.3, background: m.color + "18", color: m.color, border: `1px solid ${m.color}30`, flexShrink: 0 }}>{m.icon} {name}</span>
                  {isCore && <span style={{ fontSize: 9, fontWeight: 700, color: th.textFaint, background: th.border, padding: "2px 7px", borderRadius: 10, textTransform: "uppercase", letterSpacing: 0.5, flexShrink: 0 }}>core</span>}
                  <div style={{ flex: 1 }} />
                  <button type="button" title={isCore ? "Core type - cannot delete" : settingsGuard.title} onClick={() => removeType(i)} disabled={isCore || settingsGuard.disabled} style={{ background: "none", border: isCore || !canManageSettings ? "none" : "1px solid #fecaca", borderRadius: 7, cursor: isCore || !canManageSettings ? "not-allowed" : "pointer", color: isCore || !canManageSettings ? th.textFaint : "#ef4444", fontSize: 11, fontWeight: 600, padding: "4px 9px", flexShrink: 0, opacity: isCore || !canManageSettings ? 0.35 : 1 }}> {isCore ? "Core" : "Remove"} </button>
                </div>
                <div style={{ padding: "12px 16px", display: "flex", flexDirection: "column", gap: 12 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}><span style={{ fontSize: 11, fontWeight: 600, color: th.textMuted, width: 40, flexShrink: 0 }}>Icon</span><div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>{TYPE_ICONS.map((ic) => <button key={ic} type="button" title={settingsGuard.title} disabled={settingsGuard.disabled} onClick={() => updateMeta(name, "icon", ic)} style={{ width: 30, height: 30, borderRadius: 7, fontSize: 14, background: m.icon === ic ? m.color + "18" : "none", border: `1px solid ${m.icon === ic ? m.color : th.border}`, cursor: settingsGuard.disabled ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", opacity: settingsGuard.disabled ? 0.55 : 1 }}>{ic}</button>)}</div></div>
                  <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}><span style={{ fontSize: 11, fontWeight: 600, color: th.textMuted, width: 40, flexShrink: 0, paddingTop: 4 }}>Color</span><ColorPicker value={m.color} onChange={(c) => updateMeta(name, "color", c)} /></div>
                </div>
                {confirmRemoveType?.idx === i && <div style={{ padding: "12px 16px", borderTop: "1px solid #fecaca", background: "#fef2f2", borderRadius: "0 0 12px 12px" }}><div style={{ fontSize: 12, fontWeight: 600, color: "#dc2626", marginBottom: 8 }}>Move tasks of type "{name}" to:</div><div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}><select value={confirmRemoveType.moveTo} onChange={(e) => setConfirmRemoveType((v) => ({ ...v, moveTo: e.target.value }))} style={{ ...tIS, flex: 1, minWidth: 120, height: 32, fontSize: 12, background: "#fff" }}>{types.filter((_, ti) => ti !== i).map((t) => <option key={t} value={t}>{(meta[t] || { icon: "✅" }).icon} {t}</option>)}</select><button onClick={confirmRemoveTypeAction} style={{ padding: "4px 14px", height: 32, borderRadius: 7, border: "none", background: "#ef4444", color: "#fff", cursor: "pointer", fontSize: 12, fontWeight: 600, flexShrink: 0 }}>Confirm Remove</button><button onClick={() => setConfirmRemoveType(null)} style={{ padding: "4px 10px", height: 32, borderRadius: 7, border: "1px solid #fecaca", background: "none", color: "#dc2626", cursor: "pointer", fontSize: 12, flexShrink: 0 }}>Cancel</button></div></div>}
              </div>
            );
          })}
        </div>

        <div style={{ borderRadius: 12, border: `1px solid ${th.border}`, background: th.night ? "rgba(255,255,255,0.025)" : th.panelBg || "#f9fafb", padding: "16px" }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: th.textMuted, textTransform: "uppercase", letterSpacing: 0.7, marginBottom: 14 }}>Add New Type</div>
          {newType.name.trim() && <div style={{ marginBottom: 12 }}><span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700, background: newType.color + "18", color: newType.color, border: `1px solid ${newType.color}30` }}>{newType.icon} {newType.name.trim()}</span></div>}
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}><span style={{ fontSize: 11, fontWeight: 600, color: th.textMuted, width: 40, flexShrink: 0 }}>Name</span><input value={newType.name} disabled={!canManageSettings} title={settingsGuard.title} onChange={(e) => setNewType((v) => ({ ...v, name: e.target.value }))} placeholder="e.g. Feature, Chore, Design…" onKeyDown={(e) => e.key === "Enter" && addType()} style={{ ...tIS, flex: 1, height: 34, fontSize: 13, opacity: canManageSettings ? 1 : 0.55 }} /></div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}><span style={{ fontSize: 11, fontWeight: 600, color: th.textMuted, width: 40, flexShrink: 0 }}>Icon</span><div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>{TYPE_ICONS.map((ic) => <button key={ic} type="button" title={settingsGuard.title} disabled={settingsGuard.disabled} onClick={() => setNewType((v) => ({ ...v, icon: ic }))} style={{ width: 30, height: 30, borderRadius: 7, fontSize: 14, background: newType.icon === ic ? newType.color + "18" : "none", border: `1px solid ${newType.icon === ic ? newType.color : th.border}`, cursor: settingsGuard.disabled ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", opacity: settingsGuard.disabled ? 0.55 : 1 }}>{ic}</button>)}</div></div>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}><span style={{ fontSize: 11, fontWeight: 600, color: th.textMuted, width: 40, flexShrink: 0, paddingTop: 4 }}>Color</span><ColorPicker value={newType.color} onChange={(c) => setNewType((v) => ({ ...v, color: c }))} /></div>
            <div style={{ display: "flex", justifyContent: "flex-end" }}><button type="button" title={settingsGuard.title} onClick={addType} disabled={settingsGuard.disabled || !newType.name.trim() || types.includes(newType.name.trim())} style={{ padding: "8px 20px", borderRadius: 8, border: "none", background: !settingsGuard.disabled && newType.name.trim() && !types.includes(newType.name.trim()) ? newType.color : th.border, color: "#fff", cursor: !settingsGuard.disabled && newType.name.trim() && !types.includes(newType.name.trim()) ? "pointer" : "not-allowed", fontSize: 12, fontWeight: 600, opacity: settingsGuard.disabled ? 0.55 : 1 }}>+ Add Type</button></div>
          </div>
        </div>
      </div>
    </div>
  );
}
