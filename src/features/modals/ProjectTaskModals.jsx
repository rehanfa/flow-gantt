import { useEffect, useRef, useState } from "react";
import useBreakpoint from "../../hooks/useBreakpoint.js";
import { useAuth, useTheme, useToast } from "../../hooks/contexts.js";
import Modal from "../../components/overlay/Modal.jsx";
import TaskPanel from "../../components/overlay/TaskPanel.jsx";
import ModalHeader from "../../components/overlay/ModalHeader.jsx";
import Field from "../../components/form/Field.jsx";
import {
  TASK_TYPES,
  PRIORITIES,
  STATUSES,
  TYPE_META,
  PROJECT_COLORS,
  PROJECT_ICONS,
} from "../../domain/constants/taskConstants.js";
import {
  BASE_DATE,
  toISO,
  parseDate,
  isWeekend,
  workingDaysBetween,
  addWorkingDays,
  buildHolidaySet,
  countNonWorkingDays,
  addWorkingDaysWithHolidays,
} from "../../domain/utils/dateUtils.js";
import { uid } from "../../domain/utils/taskTree.js";
import { mkIS, mkSS } from "../views/viewStyles.js";
import { migrateTasksForRemovedGroups, saveProjectGroups, saveProjectTaskTypes } from "../../domain/services/projectSettingsService.js";
import { buildProjectFromForm, createDefaultProjectForm } from "../../domain/services/projectService.js";
import { useProjectRole } from "../auth/useProjectRole.js";
import { useCapabilities } from "../auth/useCapabilities.js";
import { runAuthorized } from "../auth/runAuthorized.js";
import { CAPABILITIES } from "../../domain/policy/rbacPolicy.js";
import { guardedProps } from "../auth/capabilityUi.js";

function ChildRow({ child, members, onSave, onDelete, typeMeta }) {
  const th = useTheme();
  const [form, setForm] = useState({ ...child });
  const s = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const tSS = mkSS(th);
  const meta = (typeMeta || TYPE_META)[form.type] || (typeMeta || TYPE_META).Task || TYPE_META.Task;
  return (
    <div style={{ border: `1px solid ${th.borderSub}`, borderRadius: 8, padding: "8px 10px", marginBottom: 6, background: th.cardBg }}>
      <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 6 }}>
        <span style={{ width: 8, height: 8, borderRadius: "50%", background: meta.color, flexShrink: 0, display: "inline-block" }} />
        <input
          value={form.name}
          onChange={(e) => s("name", e.target.value)}
          placeholder="Child task name"
          style={{ ...mkIS(th), flex: 1, height: 28, fontSize: 12, padding: "0 8px" }}
        />
        <button onClick={onDelete} style={{ background: "none", border: "none", color: th.textMuted, cursor: "pointer", fontSize: 13, lineHeight: 1, flexShrink: 0 }} className="btn-ghost">✕</button>
      </div>
      <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
        <select value={form.status} onChange={(e) => { const st = e.target.value; s("status", st); if (st === "Done") s("progress", 100); else if (st === "To Do") s("progress", 0); }} style={{ ...tSS, fontSize: 11, height: 26, flex: "1 1 80px", minWidth: 80 }}>
          {STATUSES.map((x) => <option key={x}>{x}</option>)}
        </select>
        <select value={form.priority} onChange={(e) => s("priority", e.target.value)} style={{ ...tSS, fontSize: 11, height: 26, flex: "1 1 70px", minWidth: 70 }}>
          {PRIORITIES.map((x) => <option key={x}>{x}</option>)}
        </select>
        <select value={form.assigneeId || ""} onChange={(e) => s("assigneeId", e.target.value)} style={{ ...tSS, fontSize: 11, height: 26, flex: "1 1 90px", minWidth: 90 }}>
          <option value="">Unassigned</option>
          {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
        </select>
        <button onClick={() => onSave(form)} style={{ padding: "0 12px", height: 26, borderRadius: 6, border: "none", background: meta.color, color: "#fff", cursor: "pointer", fontSize: 11, fontWeight: 600, flexShrink: 0, whiteSpace: "nowrap" }}>
          Save
        </button>
      </div>
    </div>
  );
}

function InlineAddForm({ form, setForm, members, onSave, onCancel, accentColor }) {
  const th = useTheme();
  const s = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const tSS = mkSS(th);
  return (
    <div style={{ border: `1.5px solid ${accentColor}55`, borderRadius: 8, padding: "8px 10px", background: th.panelBg || th.rootBg, marginBottom: 6 }}>
      <div style={{ marginBottom: 6 }}>
        <input value={form.name} onChange={(e) => s("name", e.target.value)} placeholder="Child task name…" autoFocus style={{ ...mkIS(th), width: "100%", fontSize: 12, height: 30, padding: "0 10px", boxSizing: "border-box" }} />
      </div>
      <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
        <select value={form.status} onChange={(e) => { const st = e.target.value; s("status", st); if (st === "Done") s("progress", 100); else if (st === "To Do") s("progress", 0); }} style={{ ...tSS, fontSize: 11, height: 26, flex: "1 1 80px", minWidth: 80 }}>
          {STATUSES.map((x) => <option key={x}>{x}</option>)}
        </select>
        <select value={form.priority} onChange={(e) => s("priority", e.target.value)} style={{ ...tSS, fontSize: 11, height: 26, flex: "1 1 70px", minWidth: 70 }}>
          {PRIORITIES.map((x) => <option key={x}>{x}</option>)}
        </select>
        <select value={form.assigneeId || ""} onChange={(e) => s("assigneeId", e.target.value)} style={{ ...tSS, fontSize: 11, height: 26, flex: "1 1 90px", minWidth: 90 }}>
          <option value="">Unassigned</option>
          {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
        </select>
        <div style={{ display: "flex", gap: 5, marginLeft: "auto", flexShrink: 0 }}>
          <button onClick={onCancel} style={{ padding: "0 10px", height: 26, borderRadius: 6, border: `1px solid ${th.border}`, background: "none", color: th.textMuted, cursor: "pointer", fontSize: 11 }}>
            Cancel
          </button>
          <button onClick={() => { if (form.name.trim()) { const f = { ...form }; if (f.startDate && f.endDate) f.duration = workingDaysBetween(f.startDate, f.endDate); onSave(f); } }} style={{ padding: "0 12px", height: 26, borderRadius: 6, border: "none", background: accentColor, color: "#fff", cursor: "pointer", fontSize: 11, fontWeight: 600 }}>
            + Add
          </button>
        </div>
      </div>
    </div>
  );
}

export function TaskModal({ task, parentType, members, groups, taskTypes, typeMeta, onSave, onDelete, onClose, onFormChange, defaultGroup, allTasks = [], project }) {
  const th = useTheme();
  const { can } = useCapabilities(project);
  const isNewTask = !task?.id;
  const saveGuard = guardedProps({
    allowed: can(isNewTask ? CAPABILITIES.TASK_CREATE : CAPABILITIES.TASK_UPDATE),
    mode: "disable",
    actionLabel: isNewTask ? "create tasks" : "edit tasks",
  });
  const deleteGuard = guardedProps({ allowed: can(CAPABILITIES.TASK_DELETE), mode: "disable", actionLabel: "delete tasks" });
  const { isMobile } = useBreakpoint();
  const tMeta = typeMeta || TYPE_META;
  const tTypes = taskTypes || TASK_TYPES;
  const isNew = !task?.id;
  const today = toISO(BASE_DATE);
  const blank = { name: "", type: parentType ? "Task" : "Task", description: "", startDate: today, endDate: addWorkingDays(today, 4), priority: "Normal", status: "To Do", assigneeId: "", group: defaultGroup || groups[0] || "General", dependencies: [], progress: 0, milestone: false, children: [] };
  const normTask = (t) => {
    if (!t) return blank;
    if (t.startDate && t.endDate) return { children: [], ...t };
    const start = t.start ?? 0, dur = t.duration ?? 1;
    const sd = toISO(new Date(BASE_DATE.getTime() + start * 86400000));
    const ed = addWorkingDays(sd, Math.max(1, dur) - 1);
    return { children: [], ...t, startDate: sd, endDate: ed, duration: workingDaysBetween(sd, ed) };
  };
  const [form, setForm] = useState(isNew ? blank : normTask(task));
  const [addCF, setAddCF] = useState(null);
  const [depSearch, setDepSearch] = useState("");
  const [depOpen, setDepOpen] = useState(false);
  const depRef = useRef(null);

  useEffect(() => { if (onFormChange && form.startDate && form.endDate) onFormChange({ ...form, id: task?.id }); }, [form]);
  useEffect(() => {
    if (!depOpen) return;
    const h = (e) => { if (depRef.current && !depRef.current.contains(e.target)) setDepOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [depOpen]);

  const handleClose = () => { onFormChange?.(null); onClose(); };
  const s = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const setType = (t) => { s("type", t); s("milestone", t === "Milestone"); };
  const meta = tMeta[form.type] || tMeta.Task || TYPE_META.Task;
  const childCount = (form.children || []).length;

  const dateBadge = () => {
    if (!form.endDate) return null;
    const end = new Date(form.endDate); end.setHours(0, 0, 0, 0);
    const now = new Date(); now.setHours(0, 0, 0, 0);
    const diff = Math.round((end - now) / 86400000);
    if (form.status === "Done") return { label: "Completed", color: "#22c55e", bg: "#22c55e15" };
    if (diff < 0) return { label: `${Math.abs(diff)}d overdue`, color: "#ef4444", bg: "#ef444415" };
    if (diff === 0) return { label: "Due today", color: "#f97316", bg: "#f9731615" };
    if (diff <= 3) return { label: `${diff}d left`, color: "#f97316", bg: "#f9731615" };
    return { label: `${diff}d left`, color: th.textMuted, bg: th.night ? "rgba(255,255,255,0.06)" : th.border };
  };
  const badge = dateBadge();
  const deps = form.dependencies || [];
  const availableTasks = allTasks.filter((t) => t.id !== task?.id && !deps.includes(t.id) && (depSearch === "" || t.name.toLowerCase().includes(depSearch.toLowerCase()))).slice(0, 8);
  const addDep = (id) => { s("dependencies", [...deps, id]); setDepSearch(""); setDepOpen(false); };
  const removeDep = (id) => s("dependencies", deps.filter((d) => d !== id));
  const depTaskMap = Object.fromEntries(allTasks.map((t) => [t.id, t]));
  const saveChild = (cf) => { const c = { ...cf, id: "t" + uid(), children: cf.children || [] }; if (c.startDate && c.endDate) c.duration = workingDaysBetween(c.startDate, c.endDate); s("children", [...(form.children || []), c]); setAddCF(null); };
  const updateChild = (idx, upd) => s("children", (form.children || []).map((c, i) => i === idx ? { ...c, ...upd } : c));
  const deleteChild = (idx) => s("children", (form.children || []).filter((_, i) => i !== idx));
  const inputStyle = { ...mkIS(th) };
  const selectStyle = { ...mkSS(th) };
  const SectionDivider = ({ label }) => <div style={{ display: "flex", alignItems: "center", gap: 8, margin: "4px 0 2px" }}><span style={{ fontSize: 10, fontWeight: 700, color: th.textFaint, textTransform: "uppercase", letterSpacing: 0.8, whiteSpace: "nowrap" }}>{label}</span><div style={{ flex: 1, height: 1, background: th.border }} /></div>;
  const PRIORITY_COLORS = { Urgent: "#ef4444", High: "#f97316", Normal: "#3b82f6", Low: "#9ca3af" };
  const STATUS_COLORS = { "To Do": "#9ca3af", "In Progress": "#3b82f6", "In Review": "#f59e0b", Done: "#22c55e", Blocked: "#ef4444" };

  const Footer = (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: isMobile ? "16px 20px 24px" : "16px 28px 24px", borderTop: `1px solid ${th.border}`, flexShrink: 0, background: th.modalBg, gap: 8 }}>
      {!isNew ? (
        <button
          type="button"
          title={deleteGuard.title}
          disabled={deleteGuard.disabled}
          onClick={() => { if (deleteGuard.disabled) return; onDelete(task.id); handleClose(); }}
          style={{ padding: "10px 16px", borderRadius: 8, border: "1px solid #fecaca", background: "#fff5f5", color: "#ef4444", cursor: deleteGuard.disabled ? "not-allowed" : "pointer", fontSize: 13, fontWeight: 500, opacity: deleteGuard.disabled ? 0.55 : 1 }}
        >
          Delete
        </button>
      ) : <div />}
      <div style={{ display: "flex", gap: 10, marginLeft: "auto" }}>
        <button onClick={handleClose} style={{ padding: "10px 20px", borderRadius: 8, border: `1px solid ${th.border}`, background: "none", color: th.textSub, cursor: "pointer", fontSize: 13, fontWeight: 500 }}>Cancel</button>
        <button
          type="button"
          title={saveGuard.title}
          disabled={!form.name.trim() || saveGuard.disabled}
          onClick={() => {
            if (saveGuard.disabled || !form.name.trim()) return;
            const f = { ...form };
            if (f.startDate) {
              if (!f.endDate && f.duration != null) f.endDate = addWorkingDays(f.startDate, Math.max(1, f.duration) - 1);
              if (f.endDate) f.duration = workingDaysBetween(f.startDate, f.endDate);
            }
            onSave(f);
            handleClose();
          }}
          style={{ padding: "10px 24px", borderRadius: 8, border: "none", background: form.name.trim() && !saveGuard.disabled ? th.accent : th.borderSub, color: "#fff", cursor: form.name.trim() && !saveGuard.disabled ? "pointer" : "not-allowed", fontSize: 13, fontWeight: 600, transition: "background .15s" }}
        >
          {isNew ? "Create" : "Save"}
        </button>
      </div>
    </div>
  );

  return (
    <TaskPanel th={th} isMobile={isMobile} isTablet={false} onClose={handleClose} footer={Footer} title={isNew ? (parentType ? "Add Child Task" : "New Task") : `Edit: ${form.name || "Task"}`} isNew={isNew}>
      <div style={{ display: "flex", gap: 5, flexWrap: "wrap", marginBottom: 14 }}>
        {tTypes.map((tp) => {
          const m = tMeta[tp] || { icon: "✅", color: "#5b5bd6" };
          const active = form.type === tp;
          return <button key={tp} onClick={() => setType(tp)} style={{ padding: "3px 8px", borderRadius: 20, border: `1px solid ${active ? m.color : th.border}`, background: active ? m.color + "15" : "none", color: active ? m.color : th.textSub, cursor: "pointer", fontSize: 11, fontWeight: active ? 600 : 400, whiteSpace: "nowrap", transition: "all .12s" }}>{m.icon} {tp}</button>;
        })}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <Field th={th} label="Title" required><input style={{ ...inputStyle, fontSize: 14, fontWeight: 500 }} value={form.name} onChange={(e) => s("name", e.target.value)} placeholder="Task title" autoFocus /></Field>
        <SectionDivider label="Details" />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Field th={th} label="Status"><div style={{ display: "flex", alignItems: "center", gap: 8 }}><div style={{ width: 8, height: 8, borderRadius: "50%", background: STATUS_COLORS[form.status] || "#9ca3af", flexShrink: 0 }} /><div style={{ position: "relative", flex: 1 }}><select style={{ ...selectStyle, width: "100%" }} value={form.status} onChange={(e) => { const st = e.target.value; s("status", st); if (st === "Done") s("progress", 100); else if (st === "To Do") s("progress", 0); }}>{STATUSES.map((x) => <option key={x}>{x}</option>)}</select><span style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", pointerEvents: "none", color: th.textMuted, fontSize: 11 }}>▾</span></div></div></Field>
          <Field th={th} label="Priority"><div style={{ display: "flex", alignItems: "center", gap: 8 }}><div style={{ width: 8, height: 8, borderRadius: "50%", background: PRIORITY_COLORS[form.priority] || "#9ca3af", flexShrink: 0 }} /><div style={{ position: "relative", flex: 1 }}><select style={{ ...selectStyle, width: "100%" }} value={form.priority} onChange={(e) => s("priority", e.target.value)}>{PRIORITIES.map((x) => <option key={x}>{x}</option>)}</select><span style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", pointerEvents: "none", color: th.textMuted, fontSize: 11 }}>▾</span></div></div></Field>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: parentType ? "1fr" : "1fr 1fr", gap: 12 }}>
          <Field th={th} label="Assignee"><div style={{ position: "relative" }}><select style={selectStyle} value={form.assigneeId || ""} onChange={(e) => s("assigneeId", e.target.value)}><option value="">Unassigned</option>{members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</select><span style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", pointerEvents: "none", color: th.textMuted, fontSize: 11 }}>▾</span></div></Field>
          {!parentType && <Field th={th} label="Group"><div style={{ position: "relative" }}><select style={selectStyle} value={form.group || ""} onChange={(e) => s("group", e.target.value)}>{groups.map((g) => <option key={g}>{g}</option>)}</select><span style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", pointerEvents: "none", color: th.textMuted, fontSize: 11 }}>▾</span></div></Field>}
        </div>

        <SectionDivider label="Schedule" />
        {(() => {
          const assignee = members.find((m) => m.id === form.assigneeId);
          const hols = buildHolidaySet(project, assignee);
          const countWorkingDays = (sd, ed) => {
            if (!sd || !ed) return 1;
            let c = 1; const d = new Date(parseDate(sd)); const end = new Date(parseDate(ed));
            while (d < end) { d.setDate(d.getDate() + 1); if (!isWeekend(d) && !hols.has(toISO(d))) c++; }
            return Math.max(1, c);
          };
          const curDuration = form.duration || countWorkingDays(form.startDate || today, form.endDate || addWorkingDays(today, 4));
          const nonWorking = form.startDate && form.endDate ? countNonWorkingDays(form.startDate, form.endDate, hols) : { total: 0, weekends: 0, holidays: 0 };
          return (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <Field th={th} label="Start Date"><input style={inputStyle} type="date" value={form.startDate || today} onChange={(e) => { const sd = e.target.value; s("startDate", sd); const dur = form.duration || curDuration; s("endDate", addWorkingDaysWithHolidays(sd, dur - 1, hols)); }} /></Field>
                <Field th={th} label={<div style={{ display: "flex", alignItems: "center", gap: 6 }}><span>End Date</span>{badge && <span style={{ fontSize: 9, fontWeight: 700, padding: "1px 6px", borderRadius: 10, background: badge.bg, color: badge.color, letterSpacing: 0.2 }}>{badge.label}</span>}</div>}><input style={inputStyle} type="date" value={form.endDate || addWorkingDaysWithHolidays(today, 4, hols)} onChange={(e) => { const ed = e.target.value; s("endDate", ed); if (form.startDate) s("duration", countWorkingDays(form.startDate, ed)); }} /></Field>
              </div>
              <Field th={th} label="Duration (working days)"><div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}><input style={{ ...inputStyle, width: 80, flexShrink: 0 }} type="number" min={1} max={999} value={curDuration} onChange={(e) => { const d = Math.max(1, parseInt(e.target.value) || 1); s("duration", d); if (form.startDate) s("endDate", addWorkingDaysWithHolidays(form.startDate, d - 1, hols)); }} /><span style={{ fontSize: 11, color: th.textFaint, flexShrink: 0 }}>working days</span>{nonWorking.total > 0 && <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>{nonWorking.weekends > 0 && <span style={{ fontSize: 10, color: th.textMuted, background: th.night ? "rgba(255,255,255,0.07)" : th.border, padding: "2px 7px", borderRadius: 8, whiteSpace: "nowrap" }}>{nonWorking.weekends} weekend{nonWorking.weekends !== 1 ? "s" : ""}</span>}{nonWorking.holidays > 0 && <span style={{ fontSize: 10, color: "#f59e0b", background: "#f59e0b12", padding: "2px 7px", borderRadius: 8, whiteSpace: "nowrap" }}>{nonWorking.holidays} holiday{nonWorking.holidays !== 1 ? "s" : ""}</span>}</div>}</div></Field>
            </div>
          );
        })()}

        <Field th={th} label={<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}><span>Progress</span><span style={{ fontSize: 12, fontWeight: 700, color: meta.color }}>{form.progress || 0}%</span></div>}>
          <div style={{ position: "relative", paddingTop: 4 }}>
            <input type="range" min={0} max={100} step={5} value={form.progress || 0} onChange={(e) => s("progress", +e.target.value)} style={{ width: "100%", height: 6, cursor: "pointer", accentColor: meta.color, appearance: "none", WebkitAppearance: "none", background: `linear-gradient(to right, ${meta.color} ${form.progress || 0}%, ${th.night ? "rgba(255,255,255,0.1)" : th.border} ${form.progress || 0}%)`, borderRadius: 3, outline: "none" }} />
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}>{[0, 25, 50, 75, 100].map((v) => <span key={v} style={{ fontSize: 9, color: th.textFaint, cursor: "pointer" }} onClick={() => s("progress", v)}>{v}%</span>)}</div>
          </div>
        </Field>

        <SectionDivider label="Description" />
        <Field th={th} label=""><textarea style={{ ...inputStyle, height: 68, resize: "vertical", minHeight: 44, lineHeight: 1.5 }} value={form.description || ""} onChange={(e) => s("description", e.target.value)} placeholder="Add a description, notes, or acceptance criteria…" /></Field>

        {!parentType && allTasks.length > 0 && <>
          <SectionDivider label="Dependencies" />
          <div>
            {deps.length > 0 && <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginBottom: 8 }}>{deps.map((id) => { const t = depTaskMap[id]; if (!t) return null; const m = tMeta[t.type] || tMeta.Task || TYPE_META.Task; return <span key={id} style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "3px 8px", borderRadius: 20, fontSize: 11, fontWeight: 500, background: m.color + "15", color: m.color, border: `1px solid ${m.color}30` }}><span style={{ fontSize: 10 }}>{m.icon}</span><span style={{ maxWidth: 120, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.name}</span><button onClick={() => removeDep(id)} style={{ background: "none", border: "none", color: m.color, cursor: "pointer", fontSize: 12, lineHeight: 1, padding: 0, opacity: 0.7, marginLeft: 1 }}>×</button></span>; })}</div>}
            <div ref={depRef} style={{ position: "relative" }}>
              <div style={{ position: "relative" }}>
                <span style={{ position: "absolute", left: 9, top: "50%", transform: "translateY(-50%)", color: th.textFaint, pointerEvents: "none", display: "flex" }}><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg></span>
                <input value={depSearch} onChange={(e) => { setDepSearch(e.target.value); setDepOpen(true); }} onFocus={() => setDepOpen(true)} placeholder="Search tasks to block this one…" style={{ ...inputStyle, paddingLeft: 28, fontSize: 12 }} />
              </div>
              {depOpen && availableTasks.length > 0 && <div style={{ position: "absolute", top: "calc(100% + 4px)", left: 0, right: 0, zIndex: 500, background: th.cardBg, border: `1px solid ${th.border}`, borderRadius: 10, boxShadow: "0 4px 20px rgba(0,0,0,.12)", padding: 4, maxHeight: 180, overflowY: "auto", animation: "fadeIn .1s ease" }}>{availableTasks.map((t) => { const m = tMeta[t.type] || tMeta.Task || TYPE_META.Task; return <button key={t.id} onClick={() => addDep(t.id)} style={{ width: "100%", display: "flex", alignItems: "center", gap: 8, padding: "7px 10px", border: "none", background: "none", cursor: "pointer", borderRadius: 7, textAlign: "left" }} className="row-hover"><span style={{ fontSize: 12, flexShrink: 0 }}>{m.icon}</span><span style={{ flex: 1, fontSize: 12, color: th.textPrimary, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.name}</span><span style={{ fontSize: 10, color: th.textFaint, flexShrink: 0 }}>{t.status}</span></button>; })}</div>}
            </div>
          </div>
        </>}

        {!parentType && <>
          <SectionDivider label={`Child Tasks${childCount > 0 ? ` (${childCount})` : ""}`} />
          <div>
            <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 6 }}>
              <button onClick={() => { const sd = form.startDate || today; setAddCF({ name: "", type: "Task", description: "", startDate: sd, endDate: addWorkingDays(sd, 2), priority: "Normal", status: "To Do", assigneeId: "", dependencies: [], progress: 0, milestone: false, children: [] }); }} style={{ padding: "3px 10px", borderRadius: 6, border: `1px solid ${th.accent}`, background: "none", color: th.accent, cursor: "pointer", fontSize: 11, fontWeight: 600 }}>
                + Add Child
              </button>
            </div>
            {(form.children || []).map((child, ci) => <ChildRow key={child.id || ci} child={child} members={members} onSave={(upd) => updateChild(ci, upd)} onDelete={() => deleteChild(ci)} typeMeta={tMeta} />)}
            {addCF && <InlineAddForm form={addCF} setForm={setAddCF} members={members} groups={groups} onSave={saveChild} onCancel={() => setAddCF(null)} accentColor={th.accent} />}
          </div>
        </>}

        <label style={{ display: "flex", alignItems: "center", gap: 7, cursor: "pointer", marginTop: 2 }}>
          <input type="checkbox" checked={!!form.milestone} onChange={(e) => s("milestone", e.target.checked)} style={{ accentColor: "#ec4899", width: 13, height: 13 }} />
          <span style={{ color: th.textSub, fontSize: 12 }}>Mark as Milestone ◆</span>
        </label>
      </div>
      <div style={{ height: 16 }} />
    </TaskPanel>
  );
}

export function AddProjectModal({ onSave, onClose, existing }) {
  const th = useTheme();
  const showToast = useToast();
  const auth = useAuth();
  const role = useProjectRole(existing);
  const { isMobile } = useBreakpoint();
  const tIS = mkIS(th);
  const defaultNew = createDefaultProjectForm();
  const [form, setForm] = useState(existing || defaultNew);
  const [newGroup, setNewGroup] = useState("");
  const s = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const isEdit = !!existing?.id;
  const addGroup = () => { const g = newGroup.trim(); if (g && !(form.groups || []).includes(g)) { s("groups", [...(form.groups || []), g]); setNewGroup(""); } };
  const removeGroup = (g) => s("groups", (form.groups || []).filter((x) => x !== g));
  const toggleType = (t) => { const cur = form.taskTypes || []; if (cur.includes(t)) s("taskTypes", cur.filter((x) => x !== t)); else s("taskTypes", [...cur, t]); };

  const footer = (
    <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", padding: "16px 28px 24px", borderTop: `1px solid ${th.border}`, flexShrink: 0, background: th.modalBg }}>
      <button onClick={onClose} style={{ padding: "10px 20px", borderRadius: 8, border: `1px solid ${th.border}`, background: "none", color: th.textSub, cursor: "pointer", fontSize: 13, fontWeight: 500 }}>Cancel</button>
      <button disabled={!form.name.trim()} onClick={() => {
        if (!form.name.trim()) return;
        const built = runAuthorized(
          () => buildProjectFromForm({ existingProject: existing, form, createProjectId: () => "p" + uid(), createdAt: new Date().toISOString(), role, actor: auth?.session?.user }),
          (err) => showToast(err.message || "You do not have permission for this action.", "error")
        );
        if (!built) return;
        onSave(built);
        onClose();
      }} style={{ padding: "10px 24px", borderRadius: 8, border: "none", background: form.name.trim() ? th.accent : th.borderSub, color: "#fff", cursor: form.name.trim() ? "pointer" : "not-allowed", fontSize: 13, fontWeight: 600 }}>
        {isEdit ? "Save Changes" : "Create Project"}
      </button>
    </div>
  );
  return (
    <Modal th={th} isMobile={isMobile} onClose={onClose} width={520} footer={footer}>
      <ModalHeader th={th} title={isEdit ? "Edit Project" : "New Project"} onClose={onClose} />
      <div style={{ display: "flex", flexDirection: "column", gap: 16, paddingBottom: 8 }}>
        <Field th={th} label="Project Name" required><input style={tIS} value={form.name} onChange={(e) => s("name", e.target.value)} placeholder="e.g. Website Redesign" autoFocus /></Field>
        <Field th={th} label="Description"><textarea style={{ ...tIS, height: 64, resize: "none" }} value={form.description} onChange={(e) => s("description", e.target.value)} placeholder="What is this project about?" /></Field>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <Field th={th} label="Icon"><div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>{PROJECT_ICONS.map((ic) => <button key={ic} onClick={() => s("icon", ic)} style={{ width: 36, height: 36, borderRadius: 7, border: `2px solid ${form.icon === ic ? th.accent : th.border}`, background: form.icon === ic ? th.accentSoftBg : th.inputBg, fontSize: 16, cursor: "pointer" }}>{ic}</button>)}</div></Field>
          <Field th={th} label="Color"><div style={{ display: "flex", gap: 6, flexWrap: "wrap", paddingTop: 4 }}>{PROJECT_COLORS.map((c) => <button key={c} onClick={() => s("color", c)} style={{ width: 26, height: 26, borderRadius: "50%", background: c, border: `3px solid ${form.color === c ? "#fff" : "transparent"}`, outline: form.color === c ? `2px solid ${c}` : "none", cursor: "pointer" }} />)}</div></Field>
        </div>
        <Field th={th} label="Groups">
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 6 }}>{(form.groups || []).map((g) => <span key={g} style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "3px 10px", borderRadius: 20, background: th.accentSoftBg, color: th.accent, fontSize: 12, fontWeight: 500 }}>{g}<button onClick={() => removeGroup(g)} style={{ background: "none", border: "none", color: th.accent, cursor: "pointer", fontSize: 13, lineHeight: 1, padding: 0, marginLeft: 2, opacity: 0.7 }}>×</button></span>)}</div>
          <div style={{ display: "flex", gap: 6 }}><input value={newGroup} onChange={(e) => setNewGroup(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addGroup(); } }} placeholder="Add group..." style={{ ...tIS, flex: 1, height: 32, fontSize: 12 }} /><button onClick={addGroup} style={{ padding: "0 12px", height: 32, borderRadius: 7, border: `1px solid ${th.border}`, background: th.accent, color: "#fff", cursor: "pointer", fontSize: 12, fontWeight: 600, flexShrink: 0 }}>+ Add</button></div>
        </Field>
        <Field th={th} label="Task Types"><div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>{TASK_TYPES.map((t) => { const sel = (form.taskTypes || []).includes(t); const meta = TYPE_META[t] || { icon: "✅", color: "#3b82f6" }; return <button key={t} onClick={() => toggleType(t)} style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "4px 10px", borderRadius: 20, border: `1.5px solid ${sel ? meta.color : th.border}`, background: sel ? meta.color + "18" : th.inputBg, color: sel ? meta.color : th.textMuted, cursor: "pointer", fontSize: 12, fontWeight: sel ? 600 : 400, transition: "all .15s" }}><span>{meta.icon}</span>{t}</button>; })}</div></Field>
      </div>
    </Modal>
  );
}

export function ManageGroupsModal({ project, onUpdateProject, onClose }) {
  const th = useTheme();
  const showToast = useToast();
  const { role, can } = useCapabilities(project);
  const settingsGuard = guardedProps({ allowed: can(CAPABILITIES.SETTINGS_MANAGE), mode: "disable", actionLabel: "manage settings" });
  const tIS = mkIS(th);
  const [groups, setGroups] = useState(project.groups || ["General"]);
  const [newName, setNewName] = useState("");
  const [editing, setEditing] = useState(null);
  const renamesRef = useRef({});
  useEffect(() => { renamesRef.current = {}; }, []);
  const save = () => {
    if (settingsGuard.disabled) return;
    const next = runAuthorized(() => {
      const migrated = migrateTasksForRemovedGroups(project, groups, role);
      return saveProjectGroups({ project: migrated, groups, editing, renames: renamesRef.current, role });
    }, (err) => showToast(err.message || "You do not have permission for this action.", "error"));
    if (!next) return;
    onUpdateProject(next);
    onClose();
  };
  const commitEdit = (idx) => {
    if (settingsGuard.disabled || !editing || editing.idx !== idx) return;
    const val = editing.value.trim();
    const oldName = groups[idx];
    if (oldName && val && oldName !== val) renamesRef.current[oldName] = val;
    if (val) setGroups((g) => g.map((x, i) => i === idx ? val : x));
    setEditing(null);
  };
  const addGroup = () => { if (settingsGuard.disabled) return; const n = newName.trim(); if (!n || groups.includes(n)) return; setGroups((g) => [...g, n]); setNewName(""); };
  const removeGroup = (idx) => { if (settingsGuard.disabled || groups.length <= 1) return; setGroups((g) => g.filter((_, i) => i !== idx)); };
  const move = (idx, dir) => { if (settingsGuard.disabled) return; const next = [...groups]; const swap = idx + dir; if (swap < 0 || swap >= next.length) return; [next[idx], next[swap]] = [next[swap], next[idx]]; setGroups(next); };
  return (
    <Modal th={th} isMobile={false} onClose={onClose} width={440} footer={<div style={{ display: "flex", gap: 9, justifyContent: "flex-end", padding: "12px 16px 20px", borderTop: `1px solid ${th.border}`, flexShrink: 0, background: th.modalBg }}><button onClick={onClose} style={{ padding: "10px 14px", borderRadius: 9, border: `1px solid ${th.borderSub}`, background: "none", color: th.textSub, cursor: "pointer", fontSize: 12, minHeight: 44 }}>Cancel</button><button type="button" title={settingsGuard.title} disabled={settingsGuard.disabled} onClick={save} style={{ padding: "10px 18px", borderRadius: 9, border: "none", background: settingsGuard.disabled ? th.border : th.accent, color: "#fff", cursor: settingsGuard.disabled ? "not-allowed" : "pointer", fontSize: 12, fontWeight: 700, minHeight: 44, opacity: settingsGuard.disabled ? 0.55 : 1 }}>Save</button></div>}>
      <ModalHeader th={th} title="Manage Groups / Sections" icon="📂" onClose={onClose} />
      <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 16 }}>{groups.map((g, i) => <div key={i} style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 10px", borderRadius: 8, border: `1px solid ${th.border}`, background: th.panelBg }}><div style={{ display: "flex", flexDirection: "column", gap: 1, marginRight: 2 }}><button type="button" title={settingsGuard.title} disabled={settingsGuard.disabled} onClick={() => move(i, -1)} className="btn-ghost" style={{ background: "none", border: "none", color: th.textFaint, cursor: settingsGuard.disabled ? "not-allowed" : "pointer", fontSize: 9, padding: "0 3px", lineHeight: 1 }}>▲</button><button type="button" title={settingsGuard.title} disabled={settingsGuard.disabled} onClick={() => move(i, 1)} className="btn-ghost" style={{ background: "none", border: "none", color: th.textFaint, cursor: settingsGuard.disabled ? "not-allowed" : "pointer", fontSize: 9, padding: "0 3px", lineHeight: 1 }}>▼</button></div>{editing?.idx === i ? <input autoFocus value={editing.value} onChange={(e) => setEditing((v) => ({ ...v, value: e.target.value }))} onBlur={() => commitEdit(i)} onKeyDown={(e) => { if (e.key === "Enter") commitEdit(i); if (e.key === "Escape") setEditing(null); }} style={{ ...tIS, flex: 1, height: 26, fontSize: 12, padding: "3px 8px" }} /> : <span style={{ flex: 1, fontSize: 12, color: th.textPrimary, fontWeight: 500, cursor: settingsGuard.disabled ? "default" : "text" }} onClick={() => { if (!settingsGuard.disabled) setEditing({ idx: i, value: g }); }}>{g}</span>}<button type="button" title={settingsGuard.title} disabled={settingsGuard.disabled} onClick={() => setEditing({ idx: i, value: g })} className="btn-ghost" style={{ background: "none", border: "none", color: th.textMuted, cursor: settingsGuard.disabled ? "not-allowed" : "pointer", fontSize: 11, padding: "2px 5px", borderRadius: 4, opacity: settingsGuard.disabled ? 0.55 : 1 }}>✏️</button><button type="button" title={settingsGuard.title} onClick={() => removeGroup(i)} className="btn-ghost" disabled={settingsGuard.disabled || groups.length <= 1} style={{ background: "none", border: "none", color: groups.length <= 1 || settingsGuard.disabled ? th.textFaint : "#ef4444", cursor: groups.length <= 1 || settingsGuard.disabled ? "not-allowed" : "pointer", fontSize: 11, padding: "2px 5px", borderRadius: 4 }}>✕</button></div>)}</div>
      <div style={{ display: "flex", gap: 7, paddingBottom: 8 }}><input value={newName} disabled={settingsGuard.disabled} title={settingsGuard.title} onChange={(e) => setNewName(e.target.value)} placeholder="New group name…" onKeyDown={(e) => e.key === "Enter" && addGroup()} style={{ ...tIS, flex: 1, height: 36, fontSize: 12, opacity: settingsGuard.disabled ? 0.55 : 1 }} /><button type="button" title={settingsGuard.title} onClick={addGroup} disabled={settingsGuard.disabled || !newName.trim() || groups.includes(newName.trim())} style={{ padding: "5px 14px", borderRadius: 7, border: "none", background: !settingsGuard.disabled && newName.trim() && !groups.includes(newName.trim()) ? th.accent : th.border, color: "#fff", cursor: settingsGuard.disabled || !newName.trim() || groups.includes(newName.trim()) ? "not-allowed" : "pointer", fontSize: 12, fontWeight: 600, flexShrink: 0, minHeight: 36, opacity: settingsGuard.disabled ? 0.55 : 1 }}>+ Add</button></div>
    </Modal>
  );
}

const TYPE_ICONS = ["✅", "⚡", "📖", "◎", "🐛", "⚑", "◆", "🔧", "📌", "🎯", "🚀", "💡", "🔥", "⭐", "🏷️", "📋"];
const TYPE_COLORS = ["#3b82f6", "#8b5cf6", "#10b981", "#64748b", "#ef4444", "#f59e0b", "#ec4899", "#1d4ed8", "#6d28d9", "#047857", "#334155", "#b91c1c", "#b45309", "#9d174d", "#0369a1", "#065f46", "#4f46e5", "#0f766e"];

export function ManageTypesModal({ project, onUpdateProject, onClose }) {
  const th = useTheme();
  const showToast = useToast();
  const { role, can } = useCapabilities(project);
  const settingsGuard = guardedProps({ allowed: can(CAPABILITIES.SETTINGS_MANAGE), mode: "disable", actionLabel: "manage settings" });
  const tIS = mkIS(th);
  const [types, setTypes] = useState(project.taskTypes || ["Epic", "Story", "Task", "Subtask", "Bug", "Spike", "Milestone"]);
  const [meta, setMeta] = useState(project.typeMeta || TYPE_META);
  const [newType, setNewType] = useState({ name: "", icon: "🔧", color: "#1d4ed8" });
  const updateMeta = (name, key, val) => { if (settingsGuard.disabled) return; setMeta((m) => ({ ...m, [name]: { ...m[name], [key]: val } })); };
  const addType = () => { if (settingsGuard.disabled) return; const n = newType.name.trim(); if (!n || types.includes(n)) return; setTypes((t) => [...t, n]); setMeta((m) => ({ ...m, [n]: { icon: newType.icon, color: newType.color } })); setNewType({ name: "", icon: "🔧", color: "#1d4ed8" }); };
  const removeType = (idx) => { if (settingsGuard.disabled) return; const name = types[idx]; if (["Task", "Epic", "Story", "Bug", "Milestone"].includes(name)) return; setTypes((t) => t.filter((_, i) => i !== idx)); setMeta((m) => { const next = { ...m }; delete next[name]; return next; }); };
  const save = () => {
    if (settingsGuard.disabled) return;
    const next = runAuthorized(
      () => saveProjectTaskTypes(project, types, meta, role),
      (err) => showToast(err.message || "You do not have permission for this action.", "error")
    );
    if (!next) return;
    onUpdateProject(next);
    onClose();
  };
  return (
    <Modal th={th} isMobile={false} onClose={onClose} width={500} footer={<div style={{ display: "flex", gap: 9, justifyContent: "flex-end", padding: "12px 16px 20px", borderTop: `1px solid ${th.border}`, flexShrink: 0, background: th.modalBg }}><button onClick={onClose} style={{ padding: "10px 14px", borderRadius: 9, border: `1px solid ${th.borderSub}`, background: "none", color: th.textSub, cursor: "pointer", fontSize: 12, minHeight: 44 }}>Cancel</button><button type="button" title={settingsGuard.title} disabled={settingsGuard.disabled} onClick={save} style={{ padding: "10px 18px", borderRadius: 9, border: "none", background: settingsGuard.disabled ? th.border : th.accent, color: "#fff", cursor: settingsGuard.disabled ? "not-allowed" : "pointer", fontSize: 12, fontWeight: 700, minHeight: 44, opacity: settingsGuard.disabled ? 0.55 : 1 }}>Save</button></div>}>
      <ModalHeader th={th} title="Manage Task Types" icon="🏷️" onClose={onClose} />
      <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 16 }}>{types.map((name, i) => { const m = meta[name] || { icon: "✅", color: "#047857" }; const isCore = ["Task", "Epic", "Story", "Bug", "Milestone"].includes(name); return <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, padding: "7px 10px", borderRadius: 8, border: `1px solid ${th.border}`, background: th.panelBg }}><select value={m.icon} disabled={settingsGuard.disabled} title={settingsGuard.title} onChange={(e) => updateMeta(name, "icon", e.target.value)} style={{ ...tIS, width: 54, height: 28, fontSize: 14, padding: "2px 4px", textAlign: "center", opacity: settingsGuard.disabled ? 0.55 : 1 }}>{TYPE_ICONS.map((ic) => <option key={ic} value={ic}>{ic}</option>)}</select><span style={{ flex: 1, fontSize: 12, color: th.textPrimary, fontWeight: 600 }}>{m.icon} {name}</span><div style={{ display: "flex", gap: 3, flexWrap: "wrap", maxWidth: 120 }}>{TYPE_COLORS.map((c) => <button key={c} type="button" title={settingsGuard.title} disabled={settingsGuard.disabled} onClick={() => updateMeta(name, "color", c)} style={{ width: 14, height: 14, borderRadius: 3, background: c, border: `2px solid ${m.color === c ? "#fff" : "transparent"}`, cursor: settingsGuard.disabled ? "not-allowed" : "pointer", outline: m.color === c ? `2px solid ${c}` : "none", outlineOffset: 1, opacity: settingsGuard.disabled ? 0.55 : 1 }} />)}</div><button type="button" onClick={() => removeType(i)} disabled={isCore || settingsGuard.disabled} title={isCore ? "Core type - cannot delete" : settingsGuard.title} className="btn-ghost" style={{ background: "none", border: "none", color: isCore || settingsGuard.disabled ? th.textFaint : "#ef4444", cursor: isCore || settingsGuard.disabled ? "not-allowed" : "pointer", fontSize: 11, padding: "2px 5px", borderRadius: 4, flexShrink: 0 }}>✕</button></div>; })}</div>
      <div style={{ padding: "10px", borderRadius: 8, border: `1px solid ${th.border}`, background: th.panelBg, marginBottom: 8 }}>
        <div style={{ fontSize: 10, fontWeight: 700, color: th.textMuted, textTransform: "uppercase", letterSpacing: 0.7, marginBottom: 8 }}>Add New Type</div>
        <div style={{ display: "flex", gap: 7, alignItems: "center", flexWrap: "wrap" }}>
          <select value={newType.icon} disabled={settingsGuard.disabled} title={settingsGuard.title} onChange={(e) => setNewType((v) => ({ ...v, icon: e.target.value }))} style={{ ...tIS, width: 54, height: 36, fontSize: 14, padding: "2px 4px", textAlign: "center", opacity: settingsGuard.disabled ? 0.55 : 1 }}>{TYPE_ICONS.map((ic) => <option key={ic} value={ic}>{ic}</option>)}</select>
          <input value={newType.name} disabled={settingsGuard.disabled} title={settingsGuard.title} onChange={(e) => setNewType((v) => ({ ...v, name: e.target.value }))} placeholder="Type name…" onKeyDown={(e) => e.key === "Enter" && addType()} style={{ ...tIS, flex: 1, minWidth: 80, height: 36, fontSize: 12, opacity: settingsGuard.disabled ? 0.55 : 1 }} />
          <div style={{ display: "flex", gap: 3, flexWrap: "wrap", maxWidth: 100 }}>{TYPE_COLORS.map((c) => <button key={c} type="button" title={settingsGuard.title} disabled={settingsGuard.disabled} onClick={() => setNewType((v) => ({ ...v, color: c }))} style={{ width: 14, height: 14, borderRadius: 3, background: c, border: `2px solid ${newType.color === c ? "#fff" : "transparent"}`, cursor: settingsGuard.disabled ? "not-allowed" : "pointer", outline: newType.color === c ? `2px solid ${c}` : "none", outlineOffset: 1, opacity: settingsGuard.disabled ? 0.55 : 1 }} />)}</div>
          <button type="button" title={settingsGuard.title} onClick={addType} disabled={settingsGuard.disabled || !newType.name.trim() || types.includes(newType.name.trim())} style={{ padding: "8px 12px", borderRadius: 6, border: "none", background: !settingsGuard.disabled && newType.name.trim() && !types.includes(newType.name.trim()) ? th.accent : th.border, color: "#fff", cursor: settingsGuard.disabled || !newType.name.trim() || types.includes(newType.name.trim()) ? "not-allowed" : "pointer", fontSize: 11, fontWeight: 600, flexShrink: 0, whiteSpace: "nowrap", minHeight: 36, opacity: settingsGuard.disabled ? 0.55 : 1 }}>+ Add</button>
        </div>
      </div>
    </Modal>
  );
}
