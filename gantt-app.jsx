import { useState, useEffect, useMemo, useCallback, useRef, createContext, useContext } from "react";
import React from "react";

// ─── BREAKPOINT HOOK ─────────────────────────────────────────────────────────
function useBreakpoint(){
  const [w,setW]=useState(()=>typeof window!=="undefined"?window.innerWidth:1280);
  useEffect(()=>{
    const handler=()=>setW(window.innerWidth);
    window.addEventListener("resize",handler,{passive:true});
    return()=>window.removeEventListener("resize",handler);
  },[]);
  return{isMobile:w<640,isTablet:w>=640&&w<1024,isDesktop:w>=1024,w};
}

// ─── THEME ────────────────────────────────────────────────────────────────────
const ThemeCtx = createContext(null);
const useTheme = () => useContext(ThemeCtx);
const ProjectModalCtx = createContext(null);
const useProjectModal = () => useContext(ProjectModalCtx);
const TaskFilterCtx = createContext(null);
const ToastCtx = createContext(null);
const useToast = () => useContext(ToastCtx);

const DARK = {
  night: true,
  accent:      "#60a5fa",
  accentLight: "#93c5fd",
  accentSoftBg:"rgba(96,165,250,0.14)",
  // root bg — outer wrapper
  rootBg:      "#0f1117",
  // sidebar
  sidebarBg:   "#0d0f14",
  sidebarGradient:"#0d0f14",
  sidebarBorder: "#252836",
  // main card / content area
  cardBg:      "#161820",
  cardBorder:  "#252836",
  // topbar / toolbars
  barBg:       "#1a1c26",
  barBorder:   "#252836",
  // panel / section bg
  panelBg:     "#1a1c26",
  panelBg2:    "#1e2030",
  // rows
  rowBg0:      "transparent",
  rowBg1:      "rgba(26,28,38,.3)",
  rowBg2:      "rgba(26,28,38,.45)",
  // text
  textPrimary: "#EAEBF0",
  textSub:     "#A2A3B8",
  textMuted:   "#73748A",
  textFaint:   "#52536A",
  // borders — stronger for visibility
  border:      "#252836",
  borderSub:   "#2e3148",
  // input — slightly lighter than card for contrast
  inputBg:     "#1e2030",
  inputBorder: "#2e3148",
  inputColor:  "#EAEBF0",
  // modal
  modalBg:     "#191b25",
  // group header
  groupBg:     "#1a1c2688",
  groupBg2:    "#1e203088",
  // gantt label col
  labelBg:     "#1a1c26",
  labelHeaderBg:"#1e2030",
  // member panel
  memberStatBg:"#1a1c26",
  // scrollbar
  scrollThumb: "#2e3148",
  scrollHover: "#3d4060",
  // hover classes
  rowHoverBg:  "rgba(96,165,250,0.07)",
  rowSelectedBg:"rgba(96,165,250,0.12)",
  rowSelectedBorder:"#2e3148",
  btnGhostBg:  "rgba(255,255,255,0.07)",
  navItemHoverBg: "rgba(255,255,255,0.06)",
  navItemActiveBg: "rgba(96,165,250,0.15)",
  navItemActiveText: "#93c5fd",
  sidebarText:   "#EAEBF0",
  sidebarTextMuted:"#8A8BA0",
  tooltipBg:     "#1e2030",
  chipHoverBg:   "rgba(96,165,250,0.22)",
  focusOutline:  "#60a5fa",
};

const LIGHT = {
  night: false,
  accent:        "#5b5bd6",
  accentLight:   "#6e6ef0",
  accentSoftBg:  "rgba(91,91,214,0.08)",
  rootBg:        "#f0f2f5",
  sidebarBg:     "#ffffff",
  sidebarGradient:"#ffffff",
  sidebarBorder: "#e8e8ed",
  cardBg:        "#ffffff",
  cardBorder:    "#e8e8ed",
  barBg:         "#ffffff",
  barBorder:     "#e8e8ed",
  panelBg:       "#f7f8fa",
  panelBg2:      "#f7f8fa",
  rowBg0:        "transparent",
  rowBg1:        "transparent",
  rowBg2:        "transparent",
  textPrimary:   "#111827",
  textSub:       "#6b7280",
  textMuted:     "#6b7280",
  textFaint:     "#9ca3af",
  border:        "#e8eaed",
  borderSub:     "#d1d5db",
  inputBg:       "#ffffff",
  inputBorder:   "#d1d5db",
  inputColor:    "#111827",
  modalBg:       "#ffffff",
  groupBg:       "#f7f8fa",
  groupBg2:      "#f7f8fa",
  labelBg:       "#ffffff",
  labelHeaderBg: "#ffffff",
  memberStatBg:  "#f7f8fa",
  scrollThumb:   "#d1d5db",
  scrollHover:   "#9ca3af",
  scrollTrack:   "#f0f2f5",
  rowHoverBg:    "#f5f6f8",
  rowSelectedBg: "#eef2ff",
  rowSelectedBorder:"#c7d2fe",
  btnGhostBg:    "rgba(0,0,0,0.04)",
  navItemHoverBg:"rgba(91,91,214,0.07)",
  navItemActiveBg:"rgba(91,91,214,0.1)",
  navItemActiveText:"#5b5bd6",
  sidebarText:   "#374151",
  sidebarTextMuted:"#6b7280",
  tooltipBg:     "#1f2937",
  chipHoverBg:   "rgba(91,91,214,0.12)",
  focusOutline:  "#5b5bd6",
};

// ─── STYLES ──────────────────────────────────────────────────────────────────
const G = ({th}) => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap');
    *{box-sizing:border-box;margin:0;padding:0;}
    html,body,#root{height:100%;min-height:100vh;}
    body{background:${th.rootBg};transition:background .25s;font-family:'Inter',sans-serif;}
    ::-webkit-scrollbar{width:5px;height:5px;}
    ::-webkit-scrollbar-track{background:${th.scrollTrack||"transparent"};border-radius:8px;}
    ::-webkit-scrollbar-thumb{background:${th.scrollThumb};border-radius:8px;}
    ::-webkit-scrollbar-thumb:hover{background:${th.scrollHover};}
    .nav-item:hover{background:${th.navItemHoverBg}!important;border-radius:8px!important;}
    .nav-item.active{background:${th.navItemActiveBg}!important;border-radius:8px!important;color:${th.navItemActiveText}!important;}
    .nav-item.active span{color:${th.navItemActiveText}!important;}
    .row-hover:hover{background:${th.rowHoverBg}!important;}
    .btn-ghost:hover{background:${th.btnGhostBg}!important;border-radius:6px!important;}
    .task-bar:hover{filter:brightness(1.12);}
    .proj-card:hover{box-shadow:${th.night?"0 4px 24px rgba(96,165,250,0.08),0 1px 0 rgba(255,255,255,0.04)":"0 4px 20px rgba(0,0,0,.10)"}!important;transform:translateY(-2px);transition:all .18s;}
    .stat-card:hover{box-shadow:${th.night?"0 2px 16px rgba(96,165,250,0.07)":"0 4px 16px rgba(0,0,0,.07)"}!important;}
    input:focus,select:focus,textarea:focus{
      outline:none!important;
      border-color:${th.focusOutline}!important;
      box-shadow:0 0 0 3px ${th.focusOutline}${th.night?"33":"22"}!important;
      border-radius:8px!important;
    }
    .chip:hover{background:${th.chipHoverBg}!important;}
    .proj-tab{display:inline-flex;align-items:center;gap:5px;padding:6px 12px;border-radius:20px;border:none;cursor:pointer;font-size:12.5px;font-weight:500;white-space:nowrap;transition:background .15s,color .15s;min-width:0;}
    .proj-tab.active{background:${th.night?"rgba(96,165,250,0.15)":"#fff"};color:${th.night?th.accentLight:th.textPrimary};box-shadow:${th.night?"0 0 0 1px rgba(96,165,250,0.25)":"0 1px 4px rgba(0,0,0,.10)"};font-weight:600;}
    .proj-tab:not(.active):hover{background:${th.night?"rgba(255,255,255,0.05)":"rgba(0,0,0,.04)"};}
    .proj-tab svg{flex-shrink:0;}
    @keyframes fadeIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
    @keyframes slideIn{from{opacity:0;transform:translateX(-10px)}to{opacity:1;transform:translateX(0)}}
    @keyframes slideInRight{from{opacity:0;transform:translateX(24px)}to{opacity:1;transform:none}}
    @keyframes tooltipIn{from{opacity:0;transform:translateX(-4px)}to{opacity:1;transform:translateX(0)}}
    .fade-in{animation:fadeIn .2s ease both;}
    .slide-in{animation:slideIn .16s ease both;}
    select option{background:${th.inputBg};}
    select{line-height:1.45!important;padding:6px 10px!important;min-height:36px!important;box-sizing:border-box!important;}
    .sidebar-wrap{transition:width .22s cubic-bezier(.4,0,.2,1);}
    .nav-tooltip{position:fixed;background:${th.tooltipBg};border-radius:8px;padding:5px 10px;color:#fff;font-size:12px;font-weight:600;white-space:nowrap;pointer-events:none;z-index:9999;box-shadow:0 4px 20px rgba(0,0,0,.3);animation:tooltipIn .13s ease both;}
    .type-pill{display:inline-flex;align-items:center;gap:3px;padding:2px 7px;border-radius:10px;font-size:10px;font-weight:700;letter-spacing:.3px;text-transform:uppercase;border:1px solid;}
    .status-badge{display:inline-flex;align-items:center;padding:3px 10px;border-radius:20px;font-size:11px;font-weight:500;}
    *{-webkit-tap-highlight-color:transparent;}
    input,select,textarea,button{font-family:inherit;}
    .mobile-drawer-overlay{position:fixed;inset:0;background:rgba(0,0,0,.4);z-index:2000;backdrop-filter:blur(4px);}
    .mobile-drawer{position:fixed;left:0;top:0;bottom:0;z-index:2001;transition:transform .25s cubic-bezier(.4,0,.2,1);}
    /* hide scrollbar on tab row */
    .tab-scroll-row::-webkit-scrollbar{display:none!important;}
    @media(max-width:639px){
      .hide-mobile{display:none!important;}
      .modal-inner{width:calc(100vw - 24px)!important;max-width:100%!important;margin:12px!important;}
    }
  `}</style>
);

// ─── CONSTANTS ────────────────────────────────────────────────────────────────
const TASK_TYPES = ["Epic","Story","Task","Subtask","Bug","Spike","Milestone"];
const PRIORITIES = ["Urgent","High","Normal","Low"];
const STATUSES   = ["To Do","In Progress","In Review","Done","Blocked"];
const COLORS_P   = {Urgent:"#ef4444",High:"#f97316",Normal:"#3b82f6",Low:"#9ca3af"};
const COLORS_S   = {"To Do":"#6b7280","In Progress":"#1d4ed8","In Review":"#b45309","Done":"#15803d","Blocked":"#dc2626"};
const STATUS_BG  = {"To Do":"#f3f4f6","In Progress":"#dbeafe","In Review":"#fef9c3","Done":"#dcfce7","Blocked":"#fee2e2"};
const TYPE_META  = {
  Epic:      {icon:"⚡",color:"#3b82f6"},
  Story:     {icon:"📖",color:"#8b5cf6"},
  Task:      {icon:"✅",color:"#10b981"},
  Subtask:   {icon:"◎", color:"#64748b"},
  Bug:       {icon:"🐛",color:"#ef4444"},
  Spike:     {icon:"⚑", color:"#f59e0b"},
  Milestone: {icon:"◆", color:"#ec4899"},
};
const PROJECT_COLORS = ["#4f6ee8","#2196F3","#4CAF50","#FF9800","#F44336","#ec4899","#14b8a6","#FFC107"];
const PROJECT_ICONS  = ["🚀","📦","🎯","💡","🛠️","🌐","📊","🔥"];
const DAY_W=26, ROW_H=38, SIDEBAR_W=240, HEADER_H=52, TOTAL_DAYS=52;

// ─── DATE HELPERS (working days exclude weekends, local timezone only) ──────────
const BASE_DATE = new Date(2026,0,1); // Jan 1, 2026 (Thursday)
const WEEK_START_OFFSET = -3; // Monday of week containing Jan 1 is 3 days before (ISO week alignment)
const toISO=(d)=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const toDisplay=(iso)=>{if(!iso||typeof iso!=="string")return"";const p=iso.match(/^(\d{4})-(\d{2})-(\d{2})/);return p?`${p[3]}/${p[2]}/${p[1]}`:"";};
const fromDisplay=(s)=>{if(!s||typeof s!=="string")return"";s=s.trim();const p=s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);if(!p)return s;const y=p[3].length===2?"20"+p[3]:p[3];return`${y}-${p[2].padStart(2,"0")}-${p[1].padStart(2,"0")}`;};
const parseDate=(s)=>{const [y,m,d]=s.split("-").map(Number);return new Date(y,m-1,d);};
const isWeekend=(d)=>d.getDay()===0||d.getDay()===6;
function daysFromBase(date){const t=new Date(date);t.setHours(0,0,0,0);const b=new Date(BASE_DATE);b.setHours(0,0,0,0);return Math.round((t-b)/86400000);}
const getToday=()=>daysFromBase(new Date());
function workingDaysBetween(startStr,endStr){
  const start=parseDate(startStr), end=parseDate(endStr);
  let count=0; const d=new Date(start);
  while(d<=end){if(!isWeekend(d))count++;d.setDate(d.getDate()+1);}
  return count;
}
function addWorkingDays(startStr,n){
  const d=new Date(parseDate(startStr));
  let added=0;
  while(added<n){d.setDate(d.getDate()+1);if(!isWeekend(d))added++;}
  return toISO(d);
}
function addCalendarDays(dateStr,n){
  const d=new Date(parseDate(dateStr));
  d.setDate(d.getDate()+n);
  return toISO(d);
}
function taskStartDay(t){
  if(t.startDate)return daysFromBase(parseDate(t.startDate));
  const start=t.start??0;
  return daysFromBase(new Date(BASE_DATE.getTime()+start*86400000));
}
function taskEndDay(t){
  if(t.endDate)return daysFromBase(parseDate(t.endDate));
  // Fallback: startDate + duration (working days) -> derive endDate
  if(t.startDate&&(t.duration!=null))return daysFromBase(parseDate(addWorkingDays(t.startDate,Math.max(1,t.duration)-1)));
  const start=t.start??0, dur=t.duration??1;
  // Legacy: start is days-from-base, dur is working days — convert to calendar end
  const startDate=toISO(new Date(BASE_DATE.getTime()+start*86400000));
  return daysFromBase(parseDate(addWorkingDays(startDate,Math.max(1,dur)-1)));
}
function taskCalendarSpan(t){return Math.max(1,taskEndDay(t)-taskStartDay(t)+1);}
function monthViewBarWidth(startDay,endDay,blockW){
  let w=0;
  for(let d=startDay;d<=endDay;d++){
    const dt=new Date(BASE_DATE);dt.setDate(dt.getDate()+d);
    const daysInMonth=new Date(dt.getFullYear(),dt.getMonth()+1,0).getDate();
    w+=(1/daysInMonth)*blockW;
  }
  return w;
}

// ─── DATA MODEL (startDate/endDate, duration = working days) ──────────────────
let _taskSeq=0;
function mkItem(id,name,type,startDate,endDate,priority,status,assigneeId,group,deps=[],progress=0,desc="",children=[]){
  const duration=workingDaysBetween(startDate,endDate);
  // Stagger createdAt so tasks have a stable, unique sort order on dashboard
  const createdAt=new Date(Date.now()-(_taskSeq++)*60000).toISOString();
  return{id,name,type,startDate,endDate,duration,priority,status,assigneeId,group:group||"",
         dependencies:deps,progress,milestone:type==="Milestone",
         description:desc,createdAt,children};
}
function mkItemFromLegacy(id,name,type,startDay,workingDays,...rest){
  const startDate=toISO(new Date(BASE_DATE.getTime()+startDay*86400000));
  const endDate=addWorkingDays(startDate,Math.max(1,workingDays)-1);
  return mkItem(id,name,type,startDate,endDate,...rest);
}

// ─── LEAVE & HOLIDAY CONSTANTS ────────────────────────────────────────────────
const REGIONS=["UAE","India","Pakistan","None"];
const LEAVE_TYPES=["Annual","Sick","Public Holiday"];
const LEAVE_COLORS={Annual:"#3b82f6",Sick:"#f97316","Public Holiday":"#8b5cf6"};
const REGION_COLORS={UAE:"#3b82f6",India:"#f97316",Pakistan:"#22c55e",Custom:"#8b5cf6"};

const REGION_HOLIDAYS={
  UAE:[
    // ── 2025 ──────────────────────────────────────────────────────────────────
    {date:"2025-01-01",name:"New Year's Day"},
    {date:"2025-03-30",name:"Eid Al-Fitr"},           // moon-sighting dependent ±1 day
    {date:"2025-03-31",name:"Eid Al-Fitr Holiday"},
    {date:"2025-04-01",name:"Eid Al-Fitr Holiday"},
    {date:"2025-05-30",name:"Arafat Day (Eid Al-Adha Eve)"},
    {date:"2025-05-31",name:"Eid Al-Adha"},
    {date:"2025-06-01",name:"Eid Al-Adha Holiday"},
    {date:"2025-06-02",name:"Eid Al-Adha Holiday"},
    {date:"2025-06-27",name:"Islamic New Year (Al-Hijra)"},
    {date:"2025-09-05",name:"Prophet's Birthday (Mawlid)"},// moon-sighting ±1 day
    {date:"2025-12-01",name:"Commemoration Day"},
    {date:"2025-12-02",name:"UAE National Day"},
    {date:"2025-12-03",name:"UAE National Day Holiday"},
    // ── 2026 ──────────────────────────────────────────────────────────────────
    {date:"2026-01-01",name:"New Year's Day"},
    {date:"2026-03-20",name:"Eid Al-Fitr"},           // moon-sighting dependent ±1 day
    {date:"2026-03-21",name:"Eid Al-Fitr Holiday"},
    {date:"2026-03-22",name:"Eid Al-Fitr Holiday"},
    {date:"2026-05-26",name:"Arafat Day (Eid Al-Adha Eve)"},
    {date:"2026-05-27",name:"Eid Al-Adha"},
    {date:"2026-05-28",name:"Eid Al-Adha Holiday"},
    {date:"2026-05-29",name:"Eid Al-Adha Holiday"},
    {date:"2026-06-16",name:"Islamic New Year (Al-Hijra)"},// moved Mon per UAE law
    {date:"2026-08-24",name:"Prophet's Birthday (Mawlid)"},// moved Mon per UAE law
    {date:"2026-12-01",name:"Commemoration Day"},
    {date:"2026-12-02",name:"UAE National Day (Eid Al-Etihad)"},
    {date:"2026-12-03",name:"UAE National Day Holiday"},
  ],
  India:[
    // ── 2025 — Central Government Gazetted Holidays ──────────────────────────
    {date:"2025-01-26",name:"Republic Day"},
    {date:"2025-02-26",name:"Maha Shivaratri"},
    {date:"2025-03-14",name:"Holi"},
    {date:"2025-03-31",name:"Id-ul-Fitr (Eid)"},      // moon-sighting dependent ±1 day
    {date:"2025-04-10",name:"Mahavir Jayanti"},
    {date:"2025-04-14",name:"Dr. Ambedkar Jayanti"},
    {date:"2025-04-18",name:"Good Friday"},
    {date:"2025-05-12",name:"Buddha Purnima"},
    {date:"2025-06-07",name:"Id-ul-Zuha (Bakrid)"},   // moon-sighting dependent ±1 day
    {date:"2025-07-06",name:"Muharram"},               // moon-sighting dependent ±1 day
    {date:"2025-08-15",name:"Independence Day"},
    {date:"2025-08-16",name:"Janmashtami"},
    {date:"2025-09-05",name:"Milad-un-Nabi (Id-e-Milad)"},
    {date:"2025-10-02",name:"Gandhi Jayanti / Dussehra"},
    {date:"2025-10-20",name:"Diwali (Deepavali)"},
    {date:"2025-11-05",name:"Guru Nanak Jayanti"},
    {date:"2025-12-25",name:"Christmas Day"},
    // ── 2026 — Central Government Gazetted Holidays ──────────────────────────
    {date:"2026-01-26",name:"Republic Day"},
    {date:"2026-03-04",name:"Holi"},
    {date:"2026-03-21",name:"Id-ul-Fitr (Eid)"},      // moon-sighting dependent ±1 day
    {date:"2026-03-26",name:"Ram Navami"},
    {date:"2026-03-31",name:"Mahavir Jayanti"},
    {date:"2026-04-03",name:"Good Friday"},
    {date:"2026-04-14",name:"Dr. Ambedkar Jayanti"},
    {date:"2026-05-01",name:"Buddha Purnima"},
    {date:"2026-05-27",name:"Id-ul-Zuha (Bakrid)"},   // moon-sighting dependent ±1 day
    {date:"2026-06-26",name:"Muharram"},               // moon-sighting dependent ±1 day
    {date:"2026-08-15",name:"Independence Day"},
    {date:"2026-09-04",name:"Janmashtami"},
    {date:"2026-09-13",name:"Milad-un-Nabi (Id-e-Milad)"},
    {date:"2026-10-02",name:"Gandhi Jayanti"},
    {date:"2026-10-20",name:"Dussehra (Vijayadashami)"},
    {date:"2026-11-08",name:"Diwali (Deepavali)"},
    {date:"2026-11-24",name:"Guru Nanak Jayanti"},
    {date:"2026-12-25",name:"Christmas Day"},
  ],
  Pakistan:[
    // ── 2025 — Official Government (Cabinet Division) Holidays ────────────────
    {date:"2025-02-05",name:"Kashmir Solidarity Day"},
    {date:"2025-03-23",name:"Pakistan Day"},
    {date:"2025-03-30",name:"Eid ul-Fitr"},            // moon-sighting dependent ±1 day
    {date:"2025-03-31",name:"Eid ul-Fitr Holiday"},
    {date:"2025-04-01",name:"Eid ul-Fitr Holiday"},
    {date:"2025-05-01",name:"Labour Day"},
    {date:"2025-05-28",name:"Youm-e-Takbeer"},
    {date:"2025-06-06",name:"Eid ul-Adha"},            // moon-sighting dependent ±1 day
    {date:"2025-06-07",name:"Eid ul-Adha Holiday"},
    {date:"2025-06-08",name:"Eid ul-Adha Holiday"},
    {date:"2025-07-05",name:"Ashura"},                 // moon-sighting dependent ±1 day
    {date:"2025-07-06",name:"Ashura Holiday"},
    {date:"2025-08-05",name:"Youm-e-Istehsal"},
    {date:"2025-08-14",name:"Independence Day"},
    {date:"2025-09-06",name:"Eid Milad-un-Nabi"},      // moon-sighting dependent ±1 day
    {date:"2025-11-09",name:"Iqbal Day"},
    {date:"2025-12-25",name:"Quaid-e-Azam Day / Christmas"},
    // ── 2026 — Official Government Holidays ──────────────────────────────────
    {date:"2026-02-05",name:"Kashmir Solidarity Day"},
    {date:"2026-03-21",name:"Eid ul-Fitr"},            // moon-sighting dependent ±1 day
    {date:"2026-03-22",name:"Eid ul-Fitr Holiday"},
    {date:"2026-03-23",name:"Pakistan Day / Eid ul-Fitr Holiday"},
    {date:"2026-05-01",name:"Labour Day"},
    {date:"2026-05-27",name:"Eid ul-Adha"},            // moon-sighting dependent ±1 day
    {date:"2026-05-28",name:"Eid ul-Adha Holiday"},
    {date:"2026-05-29",name:"Eid ul-Adha Holiday"},
    {date:"2026-06-25",name:"Ashura"},                 // moon-sighting dependent ±1 day
    {date:"2026-06-26",name:"Ashura Holiday"},
    {date:"2026-08-14",name:"Independence Day"},
    {date:"2026-08-25",name:"Eid Milad-un-Nabi"},      // moon-sighting dependent ±1 day
    {date:"2026-11-09",name:"Iqbal Day"},
    {date:"2026-12-25",name:"Quaid-e-Azam Day / Christmas"},
  ],
};

// Build a Set of ISO date strings that are holidays/leaves for fast lookup
// Returns {holidaySet, counts} where counts has breakdown by category
function buildHolidaySet(project,member){
  const dates=new Set();
  // 1. Custom holidays (region="Custom") — apply to all members
  const ph=project?.holidays?.dates||[];
  ph.filter(h=>!h.region||h.region==="Custom").forEach(h=>dates.add(h.date));
  // 2. Region holidays — only if saved dates match member's region
  if(member?.region&&member.region!=="None"){
    ph.filter(h=>h.region===member.region).forEach(h=>dates.add(h.date));
  }
  // 3. Member personal leaves
  if(member?.leaves){
    member.leaves.forEach(lv=>{
      const d=new Date(parseDate(lv.startDate));
      const e=new Date(parseDate(lv.endDate));
      while(d<=e){dates.add(toISO(d));d.setDate(d.getDate()+1);}
    });
  }
  return dates;
}

// Count all non-working days between two dates (inclusive) — weekends + holidays
function countNonWorkingDays(startStr,endStr,holidaySet){
  if(!startStr||!endStr)return{total:0,weekends:0,holidays:0,leaves:0};
  const d=new Date(parseDate(startStr));
  const end=new Date(parseDate(endStr));
  let weekends=0,holidays=0;
  while(d<=end){
    const iso=toISO(d);
    const iswk=isWeekend(d);
    if(iswk)weekends++;
    else if(holidaySet&&holidaySet.has(iso))holidays++;
    d.setDate(d.getDate()+1);
  }
  return{total:weekends+holidays,weekends,holidays};
}

function addWorkingDaysWithHolidays(startStr,n,holidaySet){
  if(n<=0)return startStr; // duration=1 → end=start
  if(!holidaySet||holidaySet.size===0)return addWorkingDays(startStr,n);
  const d=new Date(parseDate(startStr));
  let added=0,safety=0;
  while(added<n&&safety<500){
    d.setDate(d.getDate()+1);safety++;
    if(!isWeekend(d)&&!holidaySet.has(toISO(d)))added++;
  }
  return toISO(d);
}

// Get all holiday dates for a project (union of project holidays + all member region holidays)
function getProjectHolidayDates(project,members){
  const dates=new Set();
  const ph=project?.holidays?.dates||[];
  ph.forEach(h=>dates.add(h.date));
  const projectMemberIds=new Set(project?.members||[]);
  members.filter(m=>projectMemberIds.has(m.id)&&m.region&&m.region!=="None")
    .forEach(m=>{(REGION_HOLIDAYS[m.region]||[]).forEach(h=>dates.add(h.date));});
  return dates;
}

const SEED_MEMBERS=[
  {id:"m1",name:"Alice Chen",  email:"alice@acme.com", role:"Admin",  avatar:"AC",color:"#4f6ee8",region:"UAE",    leaves:[]},
  {id:"m2",name:"Bob Martin",  email:"bob@acme.com",   role:"Member", avatar:"BM",color:"#3b82f6",region:"India",  leaves:[]},
  {id:"m3",name:"Carol Singh", email:"carol@acme.com", role:"Member", avatar:"CS",color:"#22c55e",region:"Pakistan",leaves:[]},
  {id:"m4",name:"David Park",  email:"david@acme.com", role:"Viewer", avatar:"DP",color:"#f97316",region:"None",   leaves:[]},
  {id:"m5",name:"Eve Torres",  email:"eve@acme.com",   role:"Member", avatar:"ET",color:"#ec4899",region:"UAE",    leaves:[]},
];

const SEED_TASKS=[
  mkItemFromLegacy("t1","Planning & Discovery","Epic",0,7,"High","Done","m1","Planning",[],100,"Kickoff and requirements phase",[
    mkItemFromLegacy("t1s1","Project Kickoff","Story",0,2,"High","Done","m1","Planning",[],100,"",[
      mkItemFromLegacy("t1s1a","Stakeholder intro meeting","Task",0,1,"Normal","Done","m1","",[],100),
      mkItemFromLegacy("t1s1b","Set up project workspace","Subtask",1,1,"Normal","Done","m2","",[],100),
    ]),
    mkItemFromLegacy("t1s2","Requirements Gathering","Story",2,5,"Urgent","Done","m2","Planning",[],100,"",[
      mkItemFromLegacy("t1s2a","Collect functional requirements","Task",2,2,"High","Done","m3","",[],100),
      mkItemFromLegacy("t1s2b","Document non-functional requirements","Subtask",4,2,"Normal","Done","m2","",[],100),
      mkItemFromLegacy("t1s2c","Stakeholder sign-off","Milestone",6,1,"Urgent","Done","m1","",[],100),
    ]),
  ]),
  mkItemFromLegacy("t2","Design","Epic",7,9,"High","In Progress","m3","Design",[],55,"UI/UX design phase",[
    mkItemFromLegacy("t2s1","UI/UX Design","Story",7,8,"High","In Progress","m3","Design",[],55,"",[
      mkItemFromLegacy("t2s1a","Wireframes — core screens","Task",7,3,"High","Done","m3","",[],100),
      mkItemFromLegacy("t2s1b","High-fidelity mockups","Task",10,3,"High","In Progress","m3","",[],60),
      mkItemFromLegacy("t2s1c","Prototype & user testing","Subtask",13,2,"Normal","To Do","m3","",[],0),
    ]),
    mkItemFromLegacy("t2s2","Design Review","Milestone",15,1,"Normal","To Do","m1","Design",[],0),
  ]),
  mkItemFromLegacy("t3","Development","Epic",7,20,"Urgent","In Progress","m2","Development",[],30,"",[
    mkItemFromLegacy("t3s1","Backend Architecture","Story",7,6,"Urgent","In Progress","m2","Development",[],40,"",[
      mkItemFromLegacy("t3s1a","Define DB schema","Task",7,2,"Urgent","Done","m2","",[],100),
      mkItemFromLegacy("t3s1b","Set up microservices","Task",9,2,"High","In Progress","m2","",[],50),
      mkItemFromLegacy("t3s1c","Auth service (JWT)","Subtask",11,2,"High","To Do","m2","",[],0),
    ]),
    mkItemFromLegacy("t3s2","Frontend Development","Story",13,10,"High","To Do","m3","Development",[],0,"",[
      mkItemFromLegacy("t3s2a","Component library setup","Task",13,2,"Normal","To Do","m3","",[],0),
      mkItemFromLegacy("t3s2b","Dashboard screens","Task",15,4,"High","To Do","m3","",[],0),
      mkItemFromLegacy("t3s2c","Gantt chart UI","Spike",19,4,"High","To Do","m3","",[],0),
    ]),
    mkItemFromLegacy("t3s3","Login bug on Safari","Bug",20,2,"Urgent","To Do","m4","Development",[],0),
  ]),
  mkItemFromLegacy("t4","QA & Release","Epic",25,15,"Urgent","To Do","m4","QA",[],0,"",[
    mkItemFromLegacy("t4s1","Testing","Story",25,8,"Urgent","To Do","m4","QA",[],0,"",[
      mkItemFromLegacy("t4s1a","Unit & integration tests","Task",25,4,"High","To Do","m4","",[],0),
      mkItemFromLegacy("t4s1b","E2E test suite","Task",29,3,"High","To Do","m4","",[],0),
    ]),
    mkItemFromLegacy("t4s2","Beta Release","Milestone",33,1,"Urgent","To Do","m1","QA",[],0),
    mkItemFromLegacy("t4s3","UAT","Story",34,5,"High","To Do","m5","QA",[],0,"",[
      mkItemFromLegacy("t4s3a","UAT sessions","Task",34,3,"High","To Do","m5","",[],0),
      mkItemFromLegacy("t4s3b","Bug triage & fixes","Bug",37,2,"Urgent","To Do","m4","",[],0),
    ]),
    mkItemFromLegacy("t4s4","Production Deployment","Milestone",39,1,"Urgent","To Do","m2","QA",[],0),
  ]),
];

const SEED_PROJECT={
  id:"p1",name:"Project Atlas",color:"#4f6ee8",icon:"🚀",
  description:"Full-stack product build from design to production.",
  members:["m1","m2","m3","m4","m5"],tasks:SEED_TASKS,
  groups:["Planning","Design","Development","QA"],
  taskTypes:["Epic","Story","Task","Subtask","Bug","Spike","Milestone"],
  typeMeta:{
    Epic:      {icon:"⚡",color:"#1d4ed8"},
    Story:     {icon:"📖",color:"#6d28d9"},
    Task:      {icon:"✅",color:"#047857"},
    Subtask:   {icon:"◎", color:"#334155"},
    Bug:       {icon:"🐛",color:"#b91c1c"},
    Spike:     {icon:"⚑", color:"#b45309"},
    Milestone: {icon:"◆", color:"#9d174d"},
  },
  createdAt:new Date().toISOString(),
};

const SEED_PROJECT2={
  id:"p2",name:"Mobile App Launch",color:"#8b5cf6",icon:"📱",
  description:"Build and launch the iOS and Android mobile application.",
  status:"Planning",
  members:["m1","m3","m5"],
  tasks:[
    mkItemFromLegacy("p2t1","Discovery & Scoping","Epic",0,5,"High","Done","m1","Planning",[],100,"",[
      mkItemFromLegacy("p2t1a","Market research","Task",0,2,"High","Done","m1","",[],100),
      mkItemFromLegacy("p2t1b","Define MVP scope","Task",2,3,"High","Done","m3","",[],100),
    ]),
    mkItemFromLegacy("p2t2","UI Design","Epic",5,8,"High","In Progress","m3","Design",[],60,"",[
      mkItemFromLegacy("p2t2a","Onboarding screens","Task",5,3,"High","Done","m3","",[],100),
      mkItemFromLegacy("p2t2b","Core app screens","Task",8,4,"High","In Progress","m3","",[],55),
      mkItemFromLegacy("p2t2c","Design system tokens","Subtask",9,2,"Normal","To Do","m5","",[],0),
    ]),
    mkItemFromLegacy("p2t3","React Native Setup","Story",13,5,"Urgent","To Do","m5","Development",[],0,"",[
      mkItemFromLegacy("p2t3a","Expo config & navigation","Task",13,2,"High","To Do","m5","",[],0),
      mkItemFromLegacy("p2t3b","Push notifications","Task",15,3,"Normal","To Do","m5","",[],0),
    ]),
    mkItemFromLegacy("p2t4","App Store submission","Milestone",18,1,"Urgent","To Do","m1","Release",[],0),
  ],
  groups:["Planning","Design","Development","Release"],
  taskTypes:["Epic","Story","Task","Subtask","Bug","Milestone"],
  typeMeta:{Epic:{icon:"⚡",color:"#7c3aed"},Story:{icon:"📖",color:"#6d28d9"},Task:{icon:"✅",color:"#047857"},Subtask:{icon:"◎",color:"#334155"},Bug:{icon:"🐛",color:"#b91c1c"},Milestone:{icon:"◆",color:"#9d174d"}},
  createdAt:new Date(Date.now()-86400000*10).toISOString(),
};

const SEED_PROJECT3={
  id:"p3",name:"Q2 Marketing Campaign",color:"#ec4899",icon:"🎯",
  description:"Plan and execute marketing campaigns for Q2 across all channels.",
  status:"Active",
  members:["m1","m4","m5"],
  tasks:[
    mkItemFromLegacy("p3t1","Campaign Strategy","Epic",0,4,"High","Done","m1","Strategy",[],100,"",[
      mkItemFromLegacy("p3t1a","Define target audience","Task",0,2,"High","Done","m1","",[],100),
      mkItemFromLegacy("p3t1b","Set KPIs & budget","Task",2,2,"High","Done","m4","",[],100),
    ]),
    mkItemFromLegacy("p3t2","Content Creation","Epic",4,8,"High","In Progress","m5","Content",[],50,"",[
      mkItemFromLegacy("p3t2a","Blog articles (x4)","Task",4,4,"Normal","Done","m5","",[],100),
      mkItemFromLegacy("p3t2b","Social media posts","Task",6,3,"Normal","In Progress","m5","",[],60),
      mkItemFromLegacy("p3t2c","Email newsletter","Task",8,2,"High","To Do","m4","",[],0),
    ]),
    mkItemFromLegacy("p3t3","Paid Ads","Story",10,6,"High","To Do","m4","Ads",[],0,"",[
      mkItemFromLegacy("p3t3a","Google Ads setup","Task",10,3,"High","To Do","m4","",[],0),
      mkItemFromLegacy("p3t3b","Meta Ads creative","Task",13,3,"Normal","To Do","m5","",[],0),
    ]),
    mkItemFromLegacy("p3t4","Campaign go-live","Milestone",16,1,"Urgent","To Do","m1","Launch",[],0),
  ],
  groups:["Strategy","Content","Ads","Launch"],
  taskTypes:["Epic","Story","Task","Milestone"],
  typeMeta:{Epic:{icon:"⚡",color:"#db2777"},Story:{icon:"📖",color:"#9d174d"},Task:{icon:"✅",color:"#047857"},Milestone:{icon:"◆",color:"#831843"}},
  createdAt:new Date(Date.now()-86400000*20).toISOString(),
};

const SEED_PROJECT4={
  id:"p4",name:"Data Platform Migration",color:"#14b8a6",icon:"🛠️",
  description:"Migrate legacy data warehouse to a modern cloud-based data platform.",
  status:"Active",
  members:["m2","m4","m1"],
  tasks:[
    mkItemFromLegacy("p4t1","Audit & Assessment","Epic",0,6,"Urgent","Done","m2","Audit",[],100,"",[
      mkItemFromLegacy("p4t1a","Inventory existing pipelines","Task",0,3,"High","Done","m2","",[],100),
      mkItemFromLegacy("p4t1b","Identify data quality issues","Task",3,3,"Urgent","Done","m4","",[],100),
    ]),
    mkItemFromLegacy("p4t2","Infrastructure Setup","Epic",6,7,"Urgent","In Progress","m2","Infra",[],45,"",[
      mkItemFromLegacy("p4t2a","Provision cloud environment","Task",6,2,"Urgent","Done","m2","",[],100),
      mkItemFromLegacy("p4t2b","Configure dbt & Airflow","Task",8,3,"High","In Progress","m2","",[],40),
      mkItemFromLegacy("p4t2c","Set up monitoring alerts","Subtask",10,2,"Normal","To Do","m4","",[],0),
    ]),
    mkItemFromLegacy("p4t3","Data migration bug — nulls","Bug",11,2,"Urgent","To Do","m4","Infra",[],0),
    mkItemFromLegacy("p4t4","Cutover & validation","Milestone",13,1,"Urgent","To Do","m1","Migration",[],0),
  ],
  groups:["Audit","Infra","Migration"],
  taskTypes:["Epic","Task","Subtask","Bug","Milestone"],
  typeMeta:{Epic:{icon:"⚡",color:"#0f766e"},Task:{icon:"✅",color:"#047857"},Subtask:{icon:"◎",color:"#334155"},Bug:{icon:"🐛",color:"#b91c1c"},Milestone:{icon:"◆",color:"#134e4a"}},
  createdAt:new Date(Date.now()-86400000*5).toISOString(),
};

const SEED_PROJECT5={
  id:"p5",name:"Customer Portal Redesign",color:"#f97316",icon:"🌐",
  description:"Redesign the customer self-service portal for improved UX and performance.",
  status:"Planning",
  members:["m3","m5","m1"],
  tasks:[
    mkItemFromLegacy("p5t1","Research & Interviews","Epic",0,5,"High","Done","m3","Research",[],100,"",[
      mkItemFromLegacy("p5t1a","User interviews (x8)","Task",0,3,"High","Done","m3","",[],100),
      mkItemFromLegacy("p5t1b","Competitive analysis","Task",3,2,"Normal","Done","m5","",[],100),
    ]),
    mkItemFromLegacy("p5t2","Wireframes & Prototype","Epic",5,7,"High","In Progress","m3","Design",[],35,"",[
      mkItemFromLegacy("p5t2a","Low-fi wireframes","Task",5,3,"High","Done","m3","",[],100),
      mkItemFromLegacy("p5t2b","Hi-fi prototype","Task",8,4,"High","In Progress","m3","",[],20),
    ]),
    mkItemFromLegacy("p5t3","Frontend Implementation","Epic",12,10,"High","To Do","m5","Dev",[],0,"",[
      mkItemFromLegacy("p5t3a","Component library","Task",12,4,"High","To Do","m5","",[],0),
      mkItemFromLegacy("p5t3b","API integration","Task",16,4,"Urgent","To Do","m5","",[],0),
      mkItemFromLegacy("p5t3c","Accessibility audit","Subtask",18,2,"Normal","To Do","m3","",[],0),
    ]),
  ],
  groups:["Research","Design","Dev"],
  taskTypes:["Epic","Task","Subtask","Milestone"],
  typeMeta:{Epic:{icon:"⚡",color:"#c2410c"},Task:{icon:"✅",color:"#047857"},Subtask:{icon:"◎",color:"#334155"},Milestone:{icon:"◆",color:"#7c2d12"}},
  createdAt:new Date(Date.now()-86400000*2).toISOString(),
};

// ─── TREE UTILS ───────────────────────────────────────────────────────────────
function uid(){return Math.random().toString(36).slice(2,9);}

function updateById(tasks,id,updater){
  const now=new Date().toISOString();
  return tasks.map(t=>{
    if(t.id===id)return{...updater(t),updatedAt:now};
    if(t.children?.length)return{...t,children:updateById(t.children,id,updater)};
    return t;
  });
}
function deleteById(tasks,id){
  return tasks.filter(t=>t.id!==id).map(t=>t.children?.length?{...t,children:deleteById(t.children,id)}:t);
}
function addChild(tasks,parentId,child){
  return tasks.map(t=>{
    if(t.id===parentId)return{...t,children:[...(t.children||[]),child]};
    if(t.children?.length)return{...t,children:addChild(t.children,parentId,child)};
    return t;
  });
}
function collectAll(tasks){
  const out=[];
  (tasks||[]).forEach(t=>{out.push(t);if(t.children?.length)out.push(...collectAll(t.children));});
  return out;
}

// Sort a flat array of tasks by startDate ascending — tasks without dates go last
function sortByDate(tasks){
  return [...tasks].sort((a,b)=>{
    if(!a.startDate&&!b.startDate)return 0;
    if(!a.startDate)return 1;
    if(!b.startDate)return -1;
    return a.startDate.localeCompare(b.startDate);
  });
}

// THE single shared normalisation function:
// 1. Recursively sorts children at every depth level by startDate
// 2. Propagates parent startDate = min(direct children startDates)
//                   endDate   = max(direct children endDates)
// Call this after every add / edit / delete / drag operation.
function normalizeTaskTree(tasks){
  // Process each task bottom-up (recurse children first)
  const processed=tasks.map(t=>{
    const kids=t.children||[];
    if(!kids.length)return t;

    // Recurse into children first so their dates are already propagated
    const normalizedKids=normalizeTaskTree(kids);

    // Sort direct children by startDate
    const sortedKids=sortByDate(normalizedKids);

    // Derive this parent's date span from direct children
    const starts=sortedKids.map(c=>c.startDate).filter(Boolean);
    const ends  =sortedKids.map(c=>c.endDate  ).filter(Boolean);

    return{
      ...t,
      children:sortedKids,
      startDate:starts.length?starts.sort()[0]          :(t.startDate||null),
      endDate  :ends  .length?ends  .sort().slice(-1)[0]:(t.endDate  ||null),
    };
  });

  // Sort this level by startDate
  return sortByDate(processed);
}

// ─── TINY COMPONENTS ─────────────────────────────────────────────────────────
function Avatar({name,color,size=26}){
  return <div style={{width:size,height:size,borderRadius:"50%",background:color||"#4f6ee8",display:"flex",alignItems:"center",justifyContent:"center",fontSize:size*.38,fontWeight:700,color:"#fff",flexShrink:0,border:"2px solid rgba(255,255,255,.1)"}}>{name?.slice(0,2)?.toUpperCase()||"?"}</div>;
}
function Badge({label,color,bg}){
  return <span style={{padding:"2px 6px",borderRadius:4,fontSize:10,fontWeight:600,background:bg||color+"22",color,border:`1px solid ${color}44`,whiteSpace:"nowrap"}}>{label}</span>;
}
function Dot({color,size=7}){return <span style={{width:size,height:size,borderRadius:"50%",background:color,display:"inline-block",flexShrink:0}}/>;}
function TypePill({type,typeMeta}){
  const meta=typeMeta||TYPE_META;
  const m=meta[type]||meta.Task||TYPE_META.Task;
  return <span className="type-pill" style={{color:m.color,borderColor:m.color+"44",background:m.color+"11"}}>{m.icon} {type}</span>;
}

// ─── EMPTY STATE ─────────────────────────────────────────────────────────────
const EMPTY_ILLUSTRATIONS={
  tasks:(color)=>(
    <svg width="52" height="52" viewBox="0 0 52 52" fill="none">
      <rect x="8" y="6" width="36" height="40" rx="5" fill={color+"15"} stroke={color+"40"} strokeWidth="1.5"/>
      <rect x="15" y="16" width="22" height="3" rx="1.5" fill={color+"60"}/>
      <rect x="15" y="23" width="16" height="3" rx="1.5" fill={color+"40"}/>
      <rect x="15" y="30" width="19" height="3" rx="1.5" fill={color+"40"}/>
      <circle cx="38" cy="38" r="9" fill={color} opacity="0.9"/>
      <line x1="38" y1="33.5" x2="38" y2="42.5" stroke="white" strokeWidth="2" strokeLinecap="round"/>
      <line x1="33.5" y1="38" x2="42.5" y2="38" stroke="white" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  ),
  members:(color)=>(
    <svg width="52" height="52" viewBox="0 0 52 52" fill="none">
      <circle cx="20" cy="18" r="8" fill={color+"20"} stroke={color+"50"} strokeWidth="1.5"/>
      <path d="M6 42c0-7.732 6.268-14 14-14s14 6.268 14 14" stroke={color+"50"} strokeWidth="1.5" strokeLinecap="round" fill="none"/>
      <circle cx="36" cy="18" r="6" fill={color+"15"} stroke={color+"40"} strokeWidth="1.5"/>
      <path d="M28 42c0-5.523 3.582-10 8-10" stroke={color+"40"} strokeWidth="1.5" strokeLinecap="round" fill="none"/>
      <circle cx="38" cy="38" r="9" fill={color} opacity="0.9"/>
      <line x1="38" y1="33.5" x2="38" y2="42.5" stroke="white" strokeWidth="2" strokeLinecap="round"/>
      <line x1="33.5" y1="38" x2="42.5" y2="38" stroke="white" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  ),
  gantt:(color)=>(
    <svg width="52" height="52" viewBox="0 0 52 52" fill="none">
      <rect x="6" y="8" width="40" height="36" rx="5" fill={color+"10"} stroke={color+"30"} strokeWidth="1.5"/>
      <rect x="12" y="17" width="14" height="4" rx="2" fill={color+"60"}/>
      <rect x="18" y="25" width="18" height="4" rx="2" fill={color+"45"}/>
      <rect x="14" y="33" width="20" height="4" rx="2" fill={color+"30"}/>
      <line x1="12" y1="13" x2="12" y2="42" stroke={color+"30"} strokeWidth="1" strokeDasharray="2 2"/>
    </svg>
  ),
  projects:(color)=>(
    <svg width="52" height="52" viewBox="0 0 52 52" fill="none">
      <path d="M8 16a4 4 0 0 1 4-4h8l4 5h16a4 4 0 0 1 4 4v16a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4V16z" fill={color+"15"} stroke={color+"40"} strokeWidth="1.5"/>
      <circle cx="38" cy="38" r="9" fill={color} opacity="0.9"/>
      <line x1="38" y1="33.5" x2="38" y2="42.5" stroke="white" strokeWidth="2" strokeLinecap="round"/>
      <line x1="33.5" y1="38" x2="42.5" y2="38" stroke="white" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  ),
  search:(color)=>(
    <svg width="52" height="52" viewBox="0 0 52 52" fill="none">
      <circle cx="22" cy="22" r="13" fill={color+"15"} stroke={color+"40"} strokeWidth="1.5"/>
      <line x1="31" y1="31" x2="44" y2="44" stroke={color+"50"} strokeWidth="2.5" strokeLinecap="round"/>
      <line x1="17" y1="22" x2="27" y2="22" stroke={color+"60"} strokeWidth="2" strokeLinecap="round"/>
    </svg>
  ),
  assigned:(color)=>(
    <svg width="52" height="52" viewBox="0 0 52 52" fill="none">
      <rect x="10" y="8" width="32" height="36" rx="4" fill={color+"10"} stroke={color+"30"} strokeWidth="1.5"/>
      <path d="M20 26l4 4 8-8" stroke={color+"70"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
      <rect x="16" y="16" width="20" height="2.5" rx="1.25" fill={color+"30"}/>
      <rect x="16" y="36" width="12" height="2.5" rx="1.25" fill={color+"20"}/>
    </svg>
  ),
};

function EmptyState({type="tasks",title,subtitle,action,actionLabel,compact=false}){
  const th=useTheme();
  const color=th.accent;
  const illus=EMPTY_ILLUSTRATIONS[type]||EMPTY_ILLUSTRATIONS.tasks;
  return(
    <div style={{
      display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",
      padding:compact?"24px 16px":"44px 24px",
      gap:compact?8:12,
      flex:1,textAlign:"center",
    }}>
      <div style={{
        width:compact?56:72,height:compact?56:72,
        borderRadius:compact?16:20,
        background:color+"0d",
        display:"flex",alignItems:"center",justifyContent:"center",
        marginBottom:compact?2:4,
      }}>
        {illus(color)}
      </div>
      <div style={{fontSize:compact?13:15,fontWeight:700,color:th.textPrimary,lineHeight:1.3}}>{title}</div>
      {subtitle&&<div style={{fontSize:compact?11:12,color:th.textMuted,maxWidth:220,lineHeight:1.5}}>{subtitle}</div>}
      {action&&actionLabel&&(
        <button onClick={action}
          style={{marginTop:4,padding:compact?"5px 14px":"7px 18px",borderRadius:8,border:"none",
            background:color,color:"#fff",cursor:"pointer",
            fontSize:compact?11:12,fontWeight:600,
            boxShadow:`0 2px 8px ${color}44`,transition:"opacity .15s"}}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}

// ─── MODAL WRAPPER ────────────────────────────────────────────────────────────
function Modal({onClose,children,footer,width=540}){
  const th=useTheme();
  const {isMobile}=useBreakpoint();
  return(
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.45)",display:"flex",alignItems:isMobile?"flex-end":"center",justifyContent:"center",zIndex:9000,padding:isMobile?0:"16px"}} onClick={onClose}>
      <div className="fade-in"
        style={{background:th.modalBg,borderRadius:isMobile?"20px 20px 0 0":16,
          width:isMobile?"100%":Math.min(width,window.innerWidth-32),
          maxHeight:isMobile?"92dvh":"88vh",
          display:"flex",flexDirection:"column",
          boxShadow:"0 20px 60px rgba(0,0,0,.2)"}}
        onClick={e=>e.stopPropagation()}>
        {isMobile&&<div style={{width:40,height:4,borderRadius:2,background:"#e0e0e0",margin:"12px auto 0",flexShrink:0}}/>}
        <div style={{overflowY:"auto",flex:1,padding:isMobile?"16px 16px 8px":"20px 24px 8px",WebkitOverflowScrolling:"touch"}}>
          {children}
        </div>
        {footer}
      </div>
    </div>
  );
}

// ─── TASK SIDE PANEL ─────────────────────────────────────────────────────────
function TaskPanel({onClose,children,footer,title,isNew}){
  const th=useTheme();
  const {isMobile,isTablet}=useBreakpoint();
  const isSmall=isMobile||isTablet;
  // On small screens fall back to bottom sheet
  if(isSmall){
    return(
      <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.45)",display:"flex",alignItems:"flex-end",justifyContent:"center",zIndex:9000}} onClick={onClose}>
        <div style={{background:th.modalBg,borderRadius:"20px 20px 0 0",width:"100%",maxHeight:"92dvh",display:"flex",flexDirection:"column",boxShadow:"0 20px 60px rgba(0,0,0,.2)"}}
          onClick={e=>e.stopPropagation()}>
          <div style={{width:40,height:4,borderRadius:2,background:"#e0e0e0",margin:"12px auto 0",flexShrink:0}}/>
          <div style={{overflowY:"auto",flex:1,padding:"16px 16px 8px",WebkitOverflowScrolling:"touch"}}>{children}</div>
          {footer}
        </div>
      </div>
    );
  }
  return(
    <>
      {/* Subtle backdrop — doesn't block interaction */}
      <div style={{position:"fixed",inset:0,zIndex:8999,pointerEvents:"none",
        background:"rgba(0,0,0,0)"}}/>
      {/* Panel */}
      <div style={{
        position:"fixed",top:0,right:0,bottom:0,
        width:Math.min(480,window.innerWidth-60),
        zIndex:9000,
        background:th.modalBg,
        borderLeft:`1px solid ${th.borderSub}`,
        display:"flex",flexDirection:"column",
        boxShadow:"-8px 0 40px rgba(0,0,0,.15)",
        animation:"slideInRight .2s cubic-bezier(.4,0,.2,1)",
      }}>
        {/* Panel header */}
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",
          padding:"16px 20px",borderBottom:`1px solid ${th.border}`,flexShrink:0,background:th.modalBg}}>
          <div style={{display:"flex",alignItems:"center",gap:8}}>
            <div style={{width:4,height:20,borderRadius:2,background:th.accent,flexShrink:0}}/>
            <h2 style={{color:th.textPrimary,fontSize:15,fontWeight:700,margin:0}}>{title}</h2>
          </div>
          <button onClick={onClose}
            style={{background:"none",border:`1px solid ${th.border}`,color:th.textMuted,
              fontSize:14,cursor:"pointer",width:28,height:28,borderRadius:7,
              display:"flex",alignItems:"center",justifyContent:"center",lineHeight:1}}
            className="btn-ghost">✕</button>
        </div>
        {/* Scrollable content */}
        <div style={{overflowY:"auto",flex:1,padding:"16px 20px 0",WebkitOverflowScrolling:"touch"}}>
          {children}
        </div>
        {footer}
      </div>
    </>
  );
}

function ModalHeader({title,onClose}){
  const th=useTheme();
  return(
    <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:14}}>
      <h2 style={{color:th.textPrimary,fontSize:18,fontWeight:700,margin:0}}>{title}</h2>
      <button onClick={onClose} style={{background:"none",border:"none",color:th.textMuted,fontSize:20,cursor:"pointer",width:32,height:32,borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center",lineHeight:1}} className="btn-ghost">✕</button>
    </div>
  );
}

function Field({label,required,children}){
  const th=useTheme();
  return(
    <div style={{display:"flex",flexDirection:"column",gap:4}}>
      <label style={{color:th.textMuted,fontSize:11,fontWeight:500}}>
        {label}{required&&<span style={{color:"#ef4444",marginLeft:2}}>*</span>}
      </label>
      {children}
    </div>
  );
}

const mkIS=(th)=>({background:th.inputBg,border:`1px solid ${th.inputBorder}`,borderRadius:7,padding:"7px 10px",color:th.inputColor,fontSize:13,width:"100%",transition:"border-color .15s"});
const mkSS=(th)=>({...mkIS(th),cursor:"pointer",appearance:"none",WebkitAppearance:"none"});

// fallback for components that haven't been converted yet (dark defaults)
const IS={background:"#1e2028",border:"1px solid #2a2c38",borderRadius:7,padding:"8px 10px",color:"#FFFFFF",fontSize:13,width:"100%"};
const SS={...IS,cursor:"pointer"};

// ─── TYPE SELECTOR ────────────────────────────────────────────────────────────
function TypeSelector({value,onChange,taskTypes,typeMeta}){
  const types=taskTypes||TASK_TYPES;
  const meta=typeMeta||TYPE_META;
  return(
    <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>
      {types.map(tp=>{
        const m=meta[tp]||{icon:"✅",color:"#047857"};
        const active=value===tp;
        return(
          <button key={tp} onClick={()=>onChange(tp)} className="chip"
            style={{padding:"4px 10px",borderRadius:14,border:`1px solid ${active?m.color:m.color+"33"}`,
              background:active?m.color+"22":"transparent",color:active?m.color:m.color+"77",
              cursor:"pointer",fontSize:11,fontWeight:active?700:500,
              display:"flex",alignItems:"center",gap:4,transition:"all .12s"}}>
            {m.icon} {tp}
          </button>
        );
      })}
    </div>
  );
}

// ─── SHARED TASK FIELDS ───────────────────────────────────────────────────────
function TaskFields({form,s,members,groups,showGroup,typeMeta,project,allMembers}){
  const th=useTheme();
  const {isMobile}=useBreakpoint();
  const tIS=mkIS(th), tSS=mkSS(th);
  const meta=(typeMeta||TYPE_META)[form.type]||(typeMeta||TYPE_META).Task||TYPE_META.Task;

  // Build holiday set for assignee (project holidays + member region + member leaves)
  const holidaySet=useMemo(()=>{
    const assignee=(allMembers||members||[]).find(m=>m.id===form.assigneeId);
    return buildHolidaySet(project,assignee);
  },[project,form.assigneeId,allMembers,members]);

  // Count working days between two dates excluding holidays
  const countWorkingDays=(startStr,endStr)=>{
    if(!startStr||!endStr)return 1;
    let count=1;
    const d=new Date(parseDate(startStr));
    const end=new Date(parseDate(endStr));
    while(d<end){d.setDate(d.getDate()+1);if(!isWeekend(d)&&!holidaySet.has(toISO(d)))count++;}
    return Math.max(1,count);
  };
  return(
    <div style={{display:"flex",flexDirection:"column",gap:12}}>
      <Field label="Name">
        <input style={tIS} value={form.name} onChange={e=>s("name",e.target.value)} placeholder={`${form.type} name…`} autoFocus/>
      </Field>
      <Field label="Description">
        <textarea style={{...tIS,height:52,resize:"none"}} value={form.description||""} onChange={e=>s("description",e.target.value)} placeholder="Add details…"/>
      </Field>
      <div style={{display:"grid",gridTemplateColumns:isMobile?"1fr":"1fr 1fr",gap:10}}>
        <Field label="Status">
          <select style={tSS} value={form.status} onChange={e=>{const st=e.target.value;s("status",st);if(st==="Done")s("progress",100);else if(st==="To Do")s("progress",0);}}>{STATUSES.map(x=><option key={x}>{x}</option>)}</select>
        </Field>
        <Field label="Priority">
          <select style={tSS} value={form.priority} onChange={e=>s("priority",e.target.value)}>{PRIORITIES.map(x=><option key={x}>{x}</option>)}</select>
        </Field>
        <Field label="Assignee">
          <select style={tSS} value={form.assigneeId||""} onChange={e=>s("assigneeId",e.target.value)}>
            <option value="">Unassigned</option>
            {members.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
        </Field>
        {showGroup&&(
          <Field label="Group / Section">
            <select style={tSS} value={form.group||""} onChange={e=>s("group",e.target.value)}>
              {groups.map(g=><option key={g}>{g}</option>)}
            </select>
          </Field>
        )}
        <Field label="Start Date">
          <input style={tIS} type="date" value={form.startDate||toISO(BASE_DATE)} onChange={e=>{
            const sd=e.target.value;
            s("startDate",sd);
            // If duration set, recompute end date skipping holidays
            if(form.duration&&form.duration>0){
              s("endDate",addWorkingDaysWithHolidays(sd,form.duration-1,holidaySet));
            } else if(form.endDate){
              s("duration",countWorkingDays(sd,form.endDate));
            }
          }}/>
        </Field>
        <Field label="Duration (days)">
          <div style={{display:"flex",alignItems:"center",gap:8}}>
            <input style={{...tIS,width:80,flexShrink:0}} type="number" min={1} max={999}
              value={form.duration||countWorkingDays(form.startDate||toISO(BASE_DATE),form.endDate||addWorkingDays(form.startDate||toISO(BASE_DATE),4))}
              onChange={e=>{
                const d=Math.max(1,parseInt(e.target.value)||1);
                s("duration",d);
                if(form.startDate){
                  s("endDate",addWorkingDaysWithHolidays(form.startDate,d-1,holidaySet));
                }
              }}/>
            <span style={{fontSize:11,color:th.textFaint}}>working days</span>
            {holidaySet.size>0&&(
              <span style={{fontSize:10,color:th.accent,background:th.accent+"12",
                padding:"2px 7px",borderRadius:8,flexShrink:0,whiteSpace:"nowrap"}}>
                {holidaySet.size} holiday{holidaySet.size!==1?"s":""} skipped
              </span>
            )}
          </div>
        </Field>
        <Field label="End Date">
          <input style={tIS} type="date"
            value={form.endDate||addWorkingDaysWithHolidays(form.startDate||toISO(BASE_DATE),4,holidaySet)}
            onChange={e=>{
              const ed=e.target.value;
              s("endDate",ed);
              if(form.startDate){
                s("duration",countWorkingDays(form.startDate,ed));
              }
            }}/>
        </Field>
      </div>
      <Field label={`Progress — ${form.progress||0}%`}>
        <input type="range" min={0} max={100} value={form.progress||0} onChange={e=>s("progress",+e.target.value)} style={{accentColor:meta.color,width:"100%"}}/>
      </Field>
      <label style={{display:"flex",alignItems:"center",gap:7,cursor:"pointer"}}>
        <input type="checkbox" checked={!!form.milestone} onChange={e=>s("milestone",e.target.checked)} style={{accentColor:"#ec4899",width:13,height:13}}/>
        <span style={{color:th.textSub,fontSize:12}}>Mark as Milestone ◆</span>
      </label>
    </div>
  );
}

// ─── CHILD ITEM ROW (inside modal's Children tab) ────────────────────────────
function ChildRow({child,members,onSave,onDelete,typeMeta}){
  const th=useTheme();
  const [form,setForm]=useState({...child});
  const s=(k,v)=>setForm(f=>({...f,[k]:v}));
  const tSS=mkSS(th);
  const meta=(typeMeta||TYPE_META)[form.type]||(typeMeta||TYPE_META).Task||TYPE_META.Task;
  return(
    <div style={{border:`1px solid ${th.borderSub}`,borderRadius:8,padding:"8px 10px",marginBottom:6,background:th.cardBg}}>
      {/* Row 1: name + delete */}
      <div style={{display:"flex",gap:8,alignItems:"center",marginBottom:6}}>
        <span style={{width:8,height:8,borderRadius:"50%",background:meta.color,flexShrink:0,display:"inline-block"}}/>
        <input value={form.name} onChange={e=>s("name",e.target.value)}
          placeholder="Child task name"
          style={{...mkIS(th),flex:1,height:28,fontSize:12,padding:"0 8px"}}/>
        <button onClick={onDelete} style={{background:"none",border:"none",color:th.textMuted,cursor:"pointer",fontSize:13,lineHeight:1,flexShrink:0}} className="btn-ghost">✕</button>
      </div>
      {/* Row 2: status + priority + assignee + save */}
      <div style={{display:"flex",gap:6,alignItems:"center",flexWrap:"wrap"}}>
        <select value={form.status} onChange={e=>{const st=e.target.value;s("status",st);if(st==="Done")s("progress",100);else if(st==="To Do")s("progress",0);}}
          style={{...tSS,fontSize:11,height:26,flex:"1 1 80px",minWidth:80}}>
          {STATUSES.map(x=><option key={x}>{x}</option>)}
        </select>
        <select value={form.priority} onChange={e=>s("priority",e.target.value)}
          style={{...tSS,fontSize:11,height:26,flex:"1 1 70px",minWidth:70}}>
          {PRIORITIES.map(x=><option key={x}>{x}</option>)}
        </select>
        <select value={form.assigneeId||""} onChange={e=>s("assigneeId",e.target.value)}
          style={{...tSS,fontSize:11,height:26,flex:"1 1 90px",minWidth:90}}>
          <option value="">Unassigned</option>
          {members.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}
        </select>
        <button onClick={()=>onSave(form)}
          style={{padding:"0 12px",height:26,borderRadius:6,border:"none",background:meta.color,color:"#fff",cursor:"pointer",fontSize:11,fontWeight:600,flexShrink:0,whiteSpace:"nowrap"}}>
          Save
        </button>
      </div>
    </div>
  );
}

// ─── INLINE ADD FORM (inside modal Children section) ─────────────────────────
function InlineAddForm({form,setForm,members,onSave,onCancel,accentColor}){
  const th=useTheme();
  const s=(k,v)=>setForm(f=>({...f,[k]:v}));
  const tSS=mkSS(th);
  return(
    <div style={{border:`1.5px solid ${accentColor}55`,borderRadius:8,padding:"8px 10px",background:th.panelBg||th.rootBg,marginBottom:6}}>
      {/* Row 1: name */}
      <div style={{marginBottom:6}}>
        <input value={form.name} onChange={e=>s("name",e.target.value)}
          placeholder="Child task name…" autoFocus
          style={{...mkIS(th),width:"100%",fontSize:12,height:30,padding:"0 10px",boxSizing:"border-box"}}/>
      </div>
      {/* Row 2: status + priority + assignee + cancel + add */}
      <div style={{display:"flex",gap:6,alignItems:"center",flexWrap:"wrap"}}>
        <select value={form.status} onChange={e=>{const st=e.target.value;s("status",st);if(st==="Done")s("progress",100);else if(st==="To Do")s("progress",0);}}
          style={{...tSS,fontSize:11,height:26,flex:"1 1 80px",minWidth:80}}>
          {STATUSES.map(x=><option key={x}>{x}</option>)}
        </select>
        <select value={form.priority} onChange={e=>s("priority",e.target.value)}
          style={{...tSS,fontSize:11,height:26,flex:"1 1 70px",minWidth:70}}>
          {PRIORITIES.map(x=><option key={x}>{x}</option>)}
        </select>
        <select value={form.assigneeId||""} onChange={e=>s("assigneeId",e.target.value)}
          style={{...tSS,fontSize:11,height:26,flex:"1 1 90px",minWidth:90}}>
          <option value="">Unassigned</option>
          {members.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}
        </select>
        <div style={{display:"flex",gap:5,marginLeft:"auto",flexShrink:0}}>
          <button onClick={onCancel}
            style={{padding:"0 10px",height:26,borderRadius:6,border:`1px solid ${th.border}`,background:"none",color:th.textMuted,cursor:"pointer",fontSize:11}}>
            Cancel
          </button>
          <button onClick={()=>{if(form.name.trim()){const f={...form};if(f.startDate&&f.endDate)f.duration=workingDaysBetween(f.startDate,f.endDate);onSave(f);}}}
            style={{padding:"0 12px",height:26,borderRadius:6,border:"none",background:accentColor,color:"#fff",cursor:"pointer",fontSize:11,fontWeight:600}}>
            + Add
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── TASK MODAL — GENERIC FULL ────────────────────────────────────────────────
function TaskModal({task,parentType,members,groups,taskTypes,typeMeta,onSave,onDelete,onClose,onFormChange,defaultGroup,allTasks=[],project}){
  const th=useTheme();
  const {isMobile}=useBreakpoint();
  const tMeta=typeMeta||TYPE_META;
  const tTypes=taskTypes||TASK_TYPES;
  const isNew=!task?.id;
  const today=toISO(BASE_DATE);
  const blank={name:"",type:parentType?"Task":"Task",description:"",startDate:today,endDate:addWorkingDays(today,4),
    priority:"Normal",status:"To Do",assigneeId:"",group:defaultGroup||groups[0]||"General",
    dependencies:[],progress:0,milestone:false,children:[]};
  const normTask=(t)=>{
    if(!t)return blank;
    if(t.startDate&&t.endDate)return{children:[],...t};
    const start=t.start??0,dur=t.duration??1;
    const sd=toISO(new Date(BASE_DATE.getTime()+start*86400000));
    const ed=addWorkingDays(sd,Math.max(1,dur)-1);
    return{children:[],...t,startDate:sd,endDate:ed,duration:workingDaysBetween(sd,ed)};
  };
  const [form,setForm]=useState(isNew?blank:normTask(task));
  const [addCF,setAddCF]=useState(null);
  const [depSearch,setDepSearch]=useState("");
  const [depOpen,setDepOpen]=useState(false);
  const depRef=useRef(null);

  useEffect(()=>{if(onFormChange&&form.startDate&&form.endDate)onFormChange({...form,id:task?.id});},[form]);
  useEffect(()=>{
    if(!depOpen)return;
    const h=(e)=>{if(depRef.current&&!depRef.current.contains(e.target))setDepOpen(false);};
    document.addEventListener("mousedown",h);return()=>document.removeEventListener("mousedown",h);
  },[depOpen]);

  const handleClose=()=>{onFormChange?.(null);onClose();};
  const s=(k,v)=>setForm(f=>({...f,[k]:v}));
  const setType=(t)=>{s("type",t);s("milestone",t==="Milestone");};
  const meta=tMeta[form.type]||tMeta.Task||TYPE_META.Task;
  const childCount=(form.children||[]).length;

  // Date badge — days remaining or overdue
  const dateBadge=()=>{
    if(!form.endDate)return null;
    const end=new Date(form.endDate); end.setHours(0,0,0,0);
    const now=new Date(); now.setHours(0,0,0,0);
    const diff=Math.round((end-now)/86400000);
    if(form.status==="Done")return{label:"Completed",color:"#22c55e",bg:"#22c55e15"};
    if(diff<0)return{label:`${Math.abs(diff)}d overdue`,color:"#ef4444",bg:"#ef444415"};
    if(diff===0)return{label:"Due today",color:"#f97316",bg:"#f9731615"};
    if(diff<=3)return{label:`${diff}d left`,color:"#f97316",bg:"#f9731615"};
    return{label:`${diff}d left`,color:th.textMuted,bg:th.night?"rgba(255,255,255,0.06)":th.border};
  };
  const badge=dateBadge();

  // Dependencies
  const deps=form.dependencies||[];
  const availableTasks=allTasks.filter(t=>
    t.id!==task?.id &&
    !deps.includes(t.id) &&
    (depSearch===''||t.name.toLowerCase().includes(depSearch.toLowerCase()))
  ).slice(0,8);
  const addDep=(id)=>{s("dependencies",[...deps,id]);setDepSearch("");setDepOpen(false);};
  const removeDep=(id)=>s("dependencies",deps.filter(d=>d!==id));
  const depTaskMap=Object.fromEntries(allTasks.map(t=>[t.id,t]));

  const saveChild=(cf)=>{const c={...cf,id:"t"+uid(),children:cf.children||[]};if(c.startDate&&c.endDate)c.duration=workingDaysBetween(c.startDate,c.endDate);s("children",[...(form.children||[]),c]);setAddCF(null);};
  const updateChild=(idx,upd)=>s("children",(form.children||[]).map((c,i)=>i===idx?{...c,...upd}:c));
  const deleteChild=(idx)=>s("children",(form.children||[]).filter((_,i)=>i!==idx));

  const inputStyle={...mkIS(th)};
  const selectStyle={...mkSS(th)};

  const SectionDivider=({label})=>(
    <div style={{display:"flex",alignItems:"center",gap:8,margin:"4px 0 2px"}}>
      <span style={{fontSize:10,fontWeight:700,color:th.textFaint,textTransform:"uppercase",letterSpacing:.8,whiteSpace:"nowrap"}}>{label}</span>
      <div style={{flex:1,height:1,background:th.border}}/>
    </div>
  );

  const PRIORITY_COLORS={"Urgent":"#ef4444","High":"#f97316","Normal":"#3b82f6","Low":"#9ca3af"};
  const STATUS_COLORS={"To Do":"#9ca3af","In Progress":"#3b82f6","In Review":"#f59e0b","Done":"#22c55e","Blocked":"#ef4444"};

  const Footer=(
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:isMobile?"16px 20px 24px":"16px 28px 24px",borderTop:`1px solid ${th.border}`,flexShrink:0,background:th.modalBg,gap:8}}>
      {!isNew
        ?<button onClick={()=>{onDelete(task.id);handleClose();}}
            style={{padding:"10px 16px",borderRadius:8,border:"1px solid #fecaca",background:"#fff5f5",color:"#ef4444",cursor:"pointer",fontSize:13,fontWeight:500}}>
            Delete
          </button>
        :<div/>}
      <div style={{display:"flex",gap:10,marginLeft:"auto"}}>
        <button onClick={handleClose}
          style={{padding:"10px 20px",borderRadius:8,border:`1px solid ${th.border}`,background:"none",color:th.textSub,cursor:"pointer",fontSize:13,fontWeight:500}}>
          Cancel
        </button>
        <button disabled={!form.name.trim()}
          onClick={()=>{if(form.name.trim()){const f={...form};if(f.startDate){if(!f.endDate&&f.duration!=null)f.endDate=addWorkingDays(f.startDate,Math.max(1,f.duration)-1);if(f.endDate)f.duration=workingDaysBetween(f.startDate,f.endDate);}onSave(f);handleClose();}}}
          style={{padding:"10px 24px",borderRadius:8,border:"none",background:form.name.trim()?th.accent:th.borderSub,color:"#fff",cursor:form.name.trim()?"pointer":"not-allowed",fontSize:13,fontWeight:600,transition:"background .15s"}}>
          {isNew?"Create":"Save"}
        </button>
      </div>
    </div>
  );

  return(
    <TaskPanel onClose={handleClose} footer={Footer}
      title={isNew?(parentType?`Add Child Task`:"New Task"):`Edit: ${form.name||"Task"}`}
      isNew={isNew}>

      {/* Task type pills */}
      <div style={{display:"flex",gap:5,flexWrap:"wrap",marginBottom:14}}>
        {tTypes.map(tp=>{
          const m=tMeta[tp]||{icon:"✅",color:"#5b5bd6"};
          const active=form.type===tp;
          return(
            <button key={tp} onClick={()=>setType(tp)}
              style={{padding:"3px 8px",borderRadius:20,border:`1px solid ${active?m.color:th.border}`,
                background:active?m.color+"15":"none",color:active?m.color:th.textSub,
                cursor:"pointer",fontSize:11,fontWeight:active?600:400,whiteSpace:"nowrap",transition:"all .12s"}}>
              {m.icon} {tp}
            </button>
          );
        })}
      </div>

      <div style={{display:"flex",flexDirection:"column",gap:10}}>

        {/* Title */}
        <Field label="Title" required>
          <input style={{...inputStyle,fontSize:14,fontWeight:500}} value={form.name} onChange={e=>s("name",e.target.value)} placeholder="Task title" autoFocus/>
        </Field>

        <SectionDivider label="Details"/>

        {/* Status + Priority with color indicators */}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
          <Field label="Status">
            <div style={{display:"flex",alignItems:"center",gap:8}}>
              <div style={{width:8,height:8,borderRadius:"50%",background:STATUS_COLORS[form.status]||"#9ca3af",flexShrink:0}}/>
              <div style={{position:"relative",flex:1}}>
                <select style={{...selectStyle,width:"100%"}} value={form.status} onChange={e=>{
                  const st=e.target.value; s("status",st);
                  if(st==="Done")s("progress",100);
                  else if(st==="To Do")s("progress",0);
                }}>
                  {STATUSES.map(x=><option key={x}>{x}</option>)}
                </select>
                <span style={{position:"absolute",right:10,top:"50%",transform:"translateY(-50%)",pointerEvents:"none",color:th.textMuted,fontSize:11}}>▾</span>
              </div>
            </div>
          </Field>
          <Field label="Priority">
            <div style={{display:"flex",alignItems:"center",gap:8}}>
              <div style={{width:8,height:8,borderRadius:"50%",background:PRIORITY_COLORS[form.priority]||"#9ca3af",flexShrink:0}}/>
              <div style={{position:"relative",flex:1}}>
                <select style={{...selectStyle,width:"100%"}} value={form.priority} onChange={e=>s("priority",e.target.value)}>
                  {PRIORITIES.map(x=><option key={x}>{x}</option>)}
                </select>
                <span style={{position:"absolute",right:10,top:"50%",transform:"translateY(-50%)",pointerEvents:"none",color:th.textMuted,fontSize:11}}>▾</span>
              </div>
            </div>
          </Field>
        </div>

        {/* Assignee + Group */}
        <div style={{display:"grid",gridTemplateColumns:parentType?"1fr":"1fr 1fr",gap:12}}>
          <Field label="Assignee">
            <div style={{position:"relative"}}>
              <select style={selectStyle} value={form.assigneeId||""} onChange={e=>s("assigneeId",e.target.value)}>
                <option value="">Unassigned</option>
                {members.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
              <span style={{position:"absolute",right:10,top:"50%",transform:"translateY(-50%)",pointerEvents:"none",color:th.textMuted,fontSize:11}}>▾</span>
            </div>
          </Field>
          {!parentType&&(
            <Field label="Group">
              <div style={{position:"relative"}}>
                <select style={selectStyle} value={form.group||""} onChange={e=>s("group",e.target.value)}>
                  {groups.map(g=><option key={g}>{g}</option>)}
                </select>
                <span style={{position:"absolute",right:10,top:"50%",transform:"translateY(-50%)",pointerEvents:"none",color:th.textMuted,fontSize:11}}>▾</span>
              </div>
            </Field>
          )}
        </div>

        <SectionDivider label="Schedule"/>

        {/* Dates + Duration — holiday-aware */}
        {(()=>{
          const assignee=members.find(m=>m.id===form.assigneeId);
          const hols=buildHolidaySet(project,assignee);
          // Count working days between two dates (inclusive), skipping weekends+holidays
          const countWorkingDays=(sd,ed)=>{
            if(!sd||!ed)return 1;
            let c=1;const d=new Date(parseDate(sd));const end=new Date(parseDate(ed));
            while(d<end){d.setDate(d.getDate()+1);if(!isWeekend(d)&&!hols.has(toISO(d)))c++;}
            return Math.max(1,c);
          };
          const curDuration=form.duration||countWorkingDays(form.startDate||today,form.endDate||addWorkingDays(today,4));
          const nonWorking=form.startDate&&form.endDate?countNonWorkingDays(form.startDate,form.endDate,hols):{total:0,weekends:0,holidays:0};
          return(
            <div style={{display:"flex",flexDirection:"column",gap:10}}>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
                <Field label="Start Date">
                  <input style={inputStyle} type="date" value={form.startDate||today} onChange={e=>{
                    const sd=e.target.value;
                    s("startDate",sd);
                    const dur=form.duration||curDuration;
                    s("endDate",addWorkingDaysWithHolidays(sd,dur-1,hols));
                  }}/>
                </Field>
                <Field label={
                  <div style={{display:"flex",alignItems:"center",gap:6}}>
                    <span>End Date</span>
                    {badge&&<span style={{fontSize:9,fontWeight:700,padding:"1px 6px",borderRadius:10,
                      background:badge.bg,color:badge.color,letterSpacing:.2}}>{badge.label}</span>}
                  </div>
                }>
                  <input style={inputStyle} type="date"
                    value={form.endDate||addWorkingDaysWithHolidays(today,4,hols)}
                    onChange={e=>{
                      const ed=e.target.value;
                      s("endDate",ed);
                      if(form.startDate)s("duration",countWorkingDays(form.startDate,ed));
                    }}/>
                </Field>
              </div>
              <Field label="Duration (working days)">
                <div style={{display:"flex",alignItems:"center",gap:8,flexWrap:"wrap"}}>
                  <input style={{...inputStyle,width:80,flexShrink:0}} type="number" min={1} max={999}
                    value={curDuration}
                    onChange={e=>{
                      const d=Math.max(1,parseInt(e.target.value)||1);
                      s("duration",d);
                      if(form.startDate)s("endDate",addWorkingDaysWithHolidays(form.startDate,d-1,hols));
                    }}/>
                  <span style={{fontSize:11,color:th.textFaint,flexShrink:0}}>working days</span>
                  {nonWorking.total>0&&(
                    <div style={{display:"flex",gap:4,flexWrap:"wrap"}}>
                      {nonWorking.weekends>0&&(
                        <span style={{fontSize:10,color:th.textMuted,background:th.night?"rgba(255,255,255,0.07)":th.border,
                          padding:"2px 7px",borderRadius:8,whiteSpace:"nowrap"}}>
                          {nonWorking.weekends} weekend{nonWorking.weekends!==1?"s":""}
                        </span>
                      )}
                      {nonWorking.holidays>0&&(
                        <span style={{fontSize:10,color:"#f59e0b",background:"#f59e0b12",
                          padding:"2px 7px",borderRadius:8,whiteSpace:"nowrap"}}>
                          {nonWorking.holidays} holiday{nonWorking.holidays!==1?"s":""}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </Field>
            </div>
          );
        })()}

        {/* Progress slider — visual with colored track */}
        <Field label={
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
            <span>Progress</span>
            <span style={{fontSize:12,fontWeight:700,color:meta.color}}>{form.progress||0}%</span>
          </div>
        }>
          <div style={{position:"relative",paddingTop:4}}>
            <input type="range" min={0} max={100} step={5} value={form.progress||0}
              onChange={e=>s("progress",+e.target.value)}
              style={{width:"100%",height:6,cursor:"pointer",
                accentColor:meta.color,
                appearance:"none",WebkitAppearance:"none",
                background:`linear-gradient(to right, ${meta.color} ${form.progress||0}%, ${th.night?"rgba(255,255,255,0.1)":th.border} ${form.progress||0}%)`,
                borderRadius:3,outline:"none"}}/>
            {/* Step markers */}
            <div style={{display:"flex",justifyContent:"space-between",marginTop:4}}>
              {[0,25,50,75,100].map(v=>(
                <span key={v} style={{fontSize:9,color:th.textFaint,cursor:"pointer"}}
                  onClick={()=>s("progress",v)}>{v}%</span>
              ))}
            </div>
          </div>
        </Field>

        <SectionDivider label="Description"/>

        {/* Description */}
        <Field label="">
          <textarea style={{...inputStyle,height:68,resize:"vertical",minHeight:44,lineHeight:1.5}}
            value={form.description||""} onChange={e=>s("description",e.target.value)}
            placeholder="Add a description, notes, or acceptance criteria…"/>
        </Field>

        {/* Dependencies */}
        {!parentType&&allTasks.length>0&&(<>
          <SectionDivider label="Dependencies"/>
          <div>
            {/* Current deps as pills */}
            {deps.length>0&&(
              <div style={{display:"flex",flexWrap:"wrap",gap:5,marginBottom:8}}>
                {deps.map(id=>{
                  const t=depTaskMap[id];
                  if(!t)return null;
                  const m=tMeta[t.type]||tMeta.Task||TYPE_META.Task;
                  return(
                    <span key={id} style={{display:"inline-flex",alignItems:"center",gap:5,
                      padding:"3px 8px",borderRadius:20,fontSize:11,fontWeight:500,
                      background:m.color+"15",color:m.color,border:`1px solid ${m.color}30`}}>
                      <span style={{fontSize:10}}>{m.icon}</span>
                      <span style={{maxWidth:120,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{t.name}</span>
                      <button onClick={()=>removeDep(id)}
                        style={{background:"none",border:"none",color:m.color,cursor:"pointer",
                          fontSize:12,lineHeight:1,padding:0,opacity:.7,marginLeft:1}}>×</button>
                    </span>
                  );
                })}
              </div>
            )}
            {/* Add dependency */}
            <div ref={depRef} style={{position:"relative"}}>
              <div style={{position:"relative"}}>
                <span style={{position:"absolute",left:9,top:"50%",transform:"translateY(-50%)",
                  color:th.textFaint,pointerEvents:"none",display:"flex"}}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                </span>
                <input value={depSearch}
                  onChange={e=>{setDepSearch(e.target.value);setDepOpen(true);}}
                  onFocus={()=>setDepOpen(true)}
                  placeholder="Search tasks to block this one…"
                  style={{...inputStyle,paddingLeft:28,fontSize:12}}/>
              </div>
              {depOpen&&availableTasks.length>0&&(
                <div style={{position:"absolute",top:"calc(100% + 4px)",left:0,right:0,
                  zIndex:500,background:th.cardBg,border:`1px solid ${th.border}`,
                  borderRadius:10,boxShadow:"0 4px 20px rgba(0,0,0,.12)",
                  padding:4,maxHeight:180,overflowY:"auto",animation:"fadeIn .1s ease"}}>
                  {availableTasks.map(t=>{
                    const m=tMeta[t.type]||tMeta.Task||TYPE_META.Task;
                    return(
                      <button key={t.id} onClick={()=>addDep(t.id)}
                        style={{width:"100%",display:"flex",alignItems:"center",gap:8,
                          padding:"7px 10px",border:"none",background:"none",
                          cursor:"pointer",borderRadius:7,textAlign:"left"}}
                        className="row-hover">
                        <span style={{fontSize:12,flexShrink:0}}>{m.icon}</span>
                        <span style={{flex:1,fontSize:12,color:th.textPrimary,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{t.name}</span>
                        <span style={{fontSize:10,color:th.textFaint,flexShrink:0}}>{t.status}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </>)}

        {/* Children */}
        {!parentType&&(<>
          <SectionDivider label={`Child Tasks${childCount>0?` (${childCount})`:""}`}/>
          <div>
            <div style={{display:"flex",justifyContent:"flex-end",marginBottom:6}}>
              <button onClick={()=>{const sd=form.startDate||today;setAddCF({name:"",type:"Task",description:"",startDate:sd,endDate:addWorkingDays(sd,2),priority:"Normal",status:"To Do",assigneeId:"",dependencies:[],progress:0,milestone:false,children:[]});}}
                style={{padding:"3px 10px",borderRadius:6,border:`1px solid ${th.accent}`,background:"none",color:th.accent,cursor:"pointer",fontSize:11,fontWeight:600}}>
                + Add Child
              </button>
            </div>
            {(form.children||[]).map((child,ci)=>(
              <ChildRow key={child.id||ci} child={child} members={members}
                onSave={upd=>updateChild(ci,upd)} onDelete={()=>deleteChild(ci)} typeMeta={tMeta}/>
            ))}
            {addCF&&(
              <InlineAddForm form={addCF} setForm={setAddCF} members={members} groups={groups}
                onSave={saveChild} onCancel={()=>setAddCF(null)} accentColor={th.accent}/>
            )}
          </div>
        </>)}

        {/* Milestone toggle */}
        <label style={{display:"flex",alignItems:"center",gap:7,cursor:"pointer",marginTop:2}}>
          <input type="checkbox" checked={!!form.milestone} onChange={e=>s("milestone",e.target.checked)} style={{accentColor:"#ec4899",width:13,height:13}}/>
          <span style={{color:th.textSub,fontSize:12}}>Mark as Milestone ◆</span>
        </label>

      </div>
      <div style={{height:16}}/>
    </TaskPanel>
  );
}
const DEFAULT_GROUPS=["Planning","Design","Development","QA","Release"];

function AddProjectModal({onSave,onClose,existing}){
  const th=useTheme();
  const tIS=mkIS(th);
  const defaultNew={name:"",description:"",color:PROJECT_COLORS[0],icon:PROJECT_ICONS[0],
    groups:[...DEFAULT_GROUPS],taskTypes:[...TASK_TYPES],typeMeta:{...TYPE_META}};
  const [form,setForm]=useState(existing||defaultNew);
  const [newGroup,setNewGroup]=useState("");
  const s=(k,v)=>setForm(f=>({...f,[k]:v}));
  const isEdit=!!existing?.id;

  const addGroup=()=>{const g=newGroup.trim();if(g&&!(form.groups||[]).includes(g)){s("groups",[...(form.groups||[]),g]);setNewGroup("");}};
  const removeGroup=(g)=>s("groups",(form.groups||[]).filter(x=>x!==g));
  const toggleType=(t)=>{
    const cur=form.taskTypes||[];
    if(cur.includes(t))s("taskTypes",cur.filter(x=>x!==t));
    else s("taskTypes",[...cur,t]);
  };

  const footer=(
    <div style={{display:"flex",gap:10,justifyContent:"flex-end",padding:"16px 28px 24px",borderTop:`1px solid ${th.border}`,flexShrink:0,background:th.modalBg}}>
      <button onClick={onClose} style={{padding:"10px 20px",borderRadius:8,border:`1px solid ${th.border}`,background:"none",color:th.textSub,cursor:"pointer",fontSize:13,fontWeight:500}}>Cancel</button>
      <button disabled={!form.name.trim()} onClick={()=>{if(form.name.trim()){
        const groups=(form.groups||[]).length?form.groups:DEFAULT_GROUPS;
        const taskTypes=(form.taskTypes||[]).length?form.taskTypes:TASK_TYPES;
        // Build typeMeta only for selected types
        const typeMeta={};taskTypes.forEach(t=>{typeMeta[t]=TYPE_META[t]||{icon:"✅",color:"#3b82f6"};});
        const p=isEdit
          ?{...existing,...form,groups,taskTypes,typeMeta}
          :{id:"p"+uid(),...form,groups,taskTypes,typeMeta,members:[],tasks:[],status:"Planning",createdAt:new Date().toISOString()};
        onSave(p);onClose();}}}
        style={{padding:"10px 24px",borderRadius:8,border:"none",background:form.name.trim()?th.accent:th.borderSub,color:"#fff",cursor:form.name.trim()?"pointer":"not-allowed",fontSize:13,fontWeight:600}}>
        {isEdit?"Save Changes":"Create Project"}
      </button>
    </div>
  );
  return(
    <Modal onClose={onClose} width={520} footer={footer}>
      <ModalHeader title={isEdit?"Edit Project":"New Project"} onClose={onClose}/>
      <div style={{display:"flex",flexDirection:"column",gap:16,paddingBottom:8}}>
        <Field label="Project Name" required>
          <input style={tIS} value={form.name} onChange={e=>s("name",e.target.value)} placeholder="e.g. Website Redesign" autoFocus/>
        </Field>
        <Field label="Description">
          <textarea style={{...tIS,height:64,resize:"none"}} value={form.description} onChange={e=>s("description",e.target.value)} placeholder="What is this project about?"/>
        </Field>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
          <Field label="Icon">
            <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>
              {PROJECT_ICONS.map(ic=><button key={ic} onClick={()=>s("icon",ic)} style={{width:36,height:36,borderRadius:7,border:`2px solid ${form.icon===ic?th.accent:th.border}`,background:form.icon===ic?th.accentSoftBg:th.inputBg,fontSize:16,cursor:"pointer"}}>{ic}</button>)}
            </div>
          </Field>
          <Field label="Color">
            <div style={{display:"flex",gap:6,flexWrap:"wrap",paddingTop:4}}>
              {PROJECT_COLORS.map(c=><button key={c} onClick={()=>s("color",c)} style={{width:26,height:26,borderRadius:"50%",background:c,border:`3px solid ${form.color===c?"#fff":"transparent"}`,outline:form.color===c?`2px solid ${c}`:"none",cursor:"pointer"}}/>)}
            </div>
          </Field>
        </div>

        {/* Groups */}
        <Field label="Groups">
          <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:6}}>
            {(form.groups||[]).map(g=>(
              <span key={g} style={{display:"inline-flex",alignItems:"center",gap:4,padding:"3px 10px",borderRadius:20,background:th.accentSoftBg,color:th.accent,fontSize:12,fontWeight:500}}>
                {g}
                <button onClick={()=>removeGroup(g)} style={{background:"none",border:"none",color:th.accent,cursor:"pointer",fontSize:13,lineHeight:1,padding:0,marginLeft:2,opacity:.7}}>×</button>
              </span>
            ))}
          </div>
          <div style={{display:"flex",gap:6}}>
            <input value={newGroup} onChange={e=>setNewGroup(e.target.value)}
              onKeyDown={e=>{if(e.key==="Enter"){e.preventDefault();addGroup();}}}
              placeholder="Add group..." style={{...tIS,flex:1,height:32,fontSize:12}}/>
            <button onClick={addGroup} style={{padding:"0 12px",height:32,borderRadius:7,border:`1px solid ${th.border}`,background:th.accent,color:"#fff",cursor:"pointer",fontSize:12,fontWeight:600,flexShrink:0}}>+ Add</button>
          </div>
        </Field>

        {/* Task Types */}
        <Field label="Task Types">
          <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
            {TASK_TYPES.map(t=>{
              const sel=(form.taskTypes||[]).includes(t);
              const meta=TYPE_META[t]||{icon:"✅",color:"#3b82f6"};
              return(
                <button key={t} onClick={()=>toggleType(t)}
                  style={{display:"inline-flex",alignItems:"center",gap:4,padding:"4px 10px",borderRadius:20,
                    border:`1.5px solid ${sel?meta.color:th.border}`,
                    background:sel?meta.color+"18":th.inputBg,
                    color:sel?meta.color:th.textMuted,
                    cursor:"pointer",fontSize:12,fontWeight:sel?600:400,transition:"all .15s"}}>
                  <span>{meta.icon}</span>{t}
                </button>
              );
            })}
          </div>
        </Field>
      </div>
    </Modal>
  );
}

// ─── MEMBER MODAL ─────────────────────────────────────────────────────────────
function MemberModal({member,onSave,onClose,project}){
  const th=useTheme();
  const tIS=mkIS(th);
  const [form,setForm]=useState(member||{id:"m"+uid(),name:"",email:"",role:"Member",avatar:"",color:PROJECT_COLORS[Math.floor(Math.random()*PROJECT_COLORS.length)],region:"None",leaves:[]});
  const s=(k,v)=>setForm(f=>({...f,[k]:v}));
  useEffect(()=>{if(!member&&form.name)s("avatar",form.name.split(" ").map(w=>w[0]).join("").slice(0,2).toUpperCase());},[form.name]);

  // Build region list: base presets + any custom regions saved in project holidays, always "None" last
  const availableRegions=useMemo(()=>{
    const base=["UAE","India","Pakistan"];
    const projectRegions=(project?.holidays?.regions||[]).filter(r=>!base.includes(r)&&r!=="Custom");
    return [...base,...projectRegions,"None"];
  },[project?.holidays?.regions]);
  const footer=(
    <div style={{display:"flex",gap:10,justifyContent:"flex-end",padding:"16px 28px 24px",borderTop:`1px solid ${th.border}`,flexShrink:0,background:th.modalBg}}>
      <button onClick={onClose} style={{padding:"10px 20px",borderRadius:8,border:`1px solid ${th.border}`,background:"none",color:th.textSub,cursor:"pointer",fontSize:13,fontWeight:500}}>Cancel</button>
      <button type="button" disabled={!form.name.trim()||!form.email.trim()} onClick={()=>{if(form.name.trim()&&form.email.trim()){onSave(form);onClose();}}}
        style={{padding:"10px 24px",borderRadius:8,border:"none",background:th.accent,color:"#fff",cursor:"pointer",fontSize:13,fontWeight:600}}>
        {member?"Save":"Add Member"}
      </button>
    </div>
  );
  return(
    <Modal onClose={onClose} width={440} footer={footer}>
      <ModalHeader title={member?"Edit Member":"Add Member"} onClose={onClose}/>
      <div style={{display:"flex",flexDirection:"column",gap:16,paddingBottom:8}}>
        <Field label="Full Name" required><input style={tIS} value={form.name} onChange={e=>s("name",e.target.value)} placeholder="Jane Doe" autoFocus/></Field>
        <Field label="Email" required><input style={tIS} type="email" value={form.email} onChange={e=>s("email",e.target.value)} placeholder="jane@company.com"/></Field>
        <Field label="Role">
          <div style={{position:"relative"}}>
            <select style={mkSS(th)} value={form.role} onChange={e=>s("role",e.target.value)}>
              {["Admin","Member","Viewer"].map(r=><option key={r}>{r}</option>)}
            </select>
            <span style={{position:"absolute",right:12,top:"50%",transform:"translateY(-50%)",pointerEvents:"none",color:th.textMuted,fontSize:12}}>▾</span>
          </div>
        </Field>
        <Field label="Region / Holidays">
          <div style={{position:"relative"}}>
            <select style={mkSS(th)} value={form.region||"None"} onChange={e=>s("region",e.target.value)}>
              {availableRegions.map(r=><option key={r} value={r}>{r==="None"?"No Region":r}</option>)}
            </select>
            <span style={{position:"absolute",right:12,top:"50%",transform:"translateY(-50%)",pointerEvents:"none",color:th.textMuted,fontSize:12}}>▾</span>
          </div>
          {form.region&&form.region!=="None"&&(()=>{
            const rc=REGION_COLORS[form.region]||"#64748b";
            const projCount=(project?.holidays?.dates||[]).filter(h=>h.region===form.region).length;
            return(
              <div style={{fontSize:11,color:th.textMuted,marginTop:6,display:"flex",alignItems:"center",gap:6}}>
                <span style={{width:8,height:8,borderRadius:"50%",background:rc,flexShrink:0,display:"inline-block"}}/>
                {projCount>0
                  ?<span>{projCount} holiday{projCount!==1?"s":""} loaded in project for {form.region}</span>
                  :<span style={{color:th.textFaint}}>No holidays loaded for {form.region} — add in the Holidays tab</span>
                }
              </div>
            );
          })()}
        </Field>
        <Field label="Color">
          <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
            {PROJECT_COLORS.map(c=><button key={c} onClick={()=>s("color",c)} style={{width:28,height:28,borderRadius:"50%",background:c,border:`3px solid ${form.color===c?"#fff":"transparent"}`,outline:form.color===c?`2px solid ${c}`:"none",cursor:"pointer"}}/>)}
          </div>
        </Field>
      </div>
    </Modal>
  );
}

function useNavTooltip(){
  const [tip,setTip]=useState(null);
  const show=(e,label)=>{const r=e.currentTarget.getBoundingClientRect();setTip({label,top:r.top+r.height/2,left:r.right+8});};
  const hide=()=>setTip(null);
  const Tooltip=tip?<div className="nav-tooltip" style={{top:tip.top-13,left:tip.left}}>{tip.label}</div>:null;
  return{show,hide,Tooltip};
}

// ─── SIDEBAR ─────────────────────────────────────────────────────────────────
function Sidebar({navPage,setNavPage,onAddProject,navCollapsed,setNavCollapsed,night,setNight,zoom,setZoom,iconMode}){
  const th=useTheme();
  const {isMobile,isTablet}=useBreakpoint();
  const isSmall=isMobile||isTablet;
  const W=isSmall?Math.min(260,window.innerWidth-48):iconMode?56:240;
  const closeMobile=()=>{if(isSmall)setNavCollapsed(true);};

  const NAV=[
    {id:"dashboard",label:"Dashboard",icon:(
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>
      </svg>)},
    {id:"projects",label:"Projects",icon:(
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
      </svg>)},
  ];

  // Chevron icons for expand/collapse toggle
  const ChevronRight=()=>(
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="9 18 15 12 9 6"/>
    </svg>
  );
  const ChevronLeft=()=>(
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="15 18 9 12 15 6"/>
    </svg>
  );

  // Tooltip wrapper for icon mode
  const sidebarContent=(
    <div style={{
      width:W,height:"100%",
      background:th.sidebarBg,
      borderRight:`1px solid ${th.sidebarBorder}`,
      display:"flex",flexDirection:"column",
      flexShrink:0,overflow:"hidden",
      transition:"width .2s cubic-bezier(.4,0,.2,1)",
    }}>

      {/* ── Logo ── */}
      <div style={{
        padding:iconMode?"14px 11px":"16px 16px 14px",
        display:"flex",alignItems:"center",
        gap:iconMode?0:10,
        flexShrink:0,
        justifyContent:iconMode?"center":"flex-start",
        minHeight:66,
        position:"relative",
      }}>
        <div style={{width:34,height:34,borderRadius:9,background:"#4f6ee8",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,boxShadow:"0 2px 8px rgba(79,110,232,.35)"}}>
          <svg width="22" height="22" viewBox="0 0 32 32" fill="none">
            <rect x="5" y="9" width="10" height="3" rx="1.5" fill="white" opacity="0.95"/>
            <rect x="10" y="15" width="13" height="3" rx="1.5" fill="white" opacity="0.95"/>
            <rect x="7" y="21" width="16" height="3" rx="1.5" fill="white" opacity="0.95"/>
          </svg>
        </div>
        {!iconMode&&(
          <div style={{flex:1,minWidth:0,overflow:"hidden"}}>
            <div style={{fontWeight:700,fontSize:15,color:th.sidebarText,letterSpacing:-.3,lineHeight:1.2,whiteSpace:"nowrap"}}>GanttFlow</div>
            <div style={{fontSize:10,color:th.sidebarTextMuted,marginTop:1,letterSpacing:.2,whiteSpace:"nowrap"}}>Project Management</div>
          </div>
        )}
        {!iconMode&&isSmall&&(
          <button onClick={closeMobile}
            style={{width:26,height:26,background:"none",border:`1px solid ${th.sidebarBorder}`,borderRadius:6,
              color:th.sidebarTextMuted,cursor:"pointer",fontSize:14,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>✕</button>
        )}
      </div>

      <div style={{height:1,background:th.sidebarBorder,margin:`0 ${iconMode?8:14}px`,flexShrink:0}}/>

      {/* ── Nav ── */}
      <div style={{flex:1,padding:`10px ${iconMode?8:8}px`,overflowY:"auto"}}>
        {!iconMode&&<div style={{fontSize:9,fontWeight:700,color:th.sidebarTextMuted,textTransform:"uppercase",letterSpacing:.8,padding:"4px 10px 6px"}}>Navigation</div>}
        {NAV.map(pg=>{
          const active=navPage===pg.id;
          return(
            <div key={pg.id}
                className={`nav-item${active?" active":""}`}
                onClick={()=>{setNavPage(pg.id);closeMobile();}}
                title={iconMode?pg.label:undefined}
                style={{
                  display:"flex",alignItems:"center",
                  gap:iconMode?0:9,
                  justifyContent:iconMode?"center":"flex-start",
                  padding:iconMode?"10px 0":"9px 10px",
                  borderRadius:8,cursor:"pointer",
                  marginBottom:1,
                  color:active?th.navItemActiveText:th.sidebarText,
                  fontWeight:active?600:400,fontSize:13,
                  position:"relative",
                  transition:"background .12s",
                  width:"100%",
                }}>
                {active&&<div style={{position:"absolute",left:0,top:"20%",bottom:"20%",width:3,borderRadius:2,background:th.accent}}/>}
                <span style={{color:active?th.accent:th.sidebarTextMuted,display:"flex",alignItems:"center",flexShrink:0,transition:"color .12s"}}>
                  {pg.icon}
                </span>
                {!iconMode&&pg.label}
            </div>
          );
        })}
      </div>

      <div style={{height:1,background:th.sidebarBorder,margin:`0 ${iconMode?8:14}px`,flexShrink:0}}/>

      {/* ── Bottom controls ── */}
      <div style={{padding:`10px ${iconMode?8:8}px 12px`,flexShrink:0,display:"flex",flexDirection:"column",gap:4}}>

        {!iconMode?(
          <>
            {/* Theme toggle row */}
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"6px 10px",borderRadius:8,marginBottom:2}}>
              <span style={{fontSize:12,color:th.sidebarTextMuted,display:"flex",alignItems:"center",gap:6}}>
                {night
                  ?<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z"/></svg>
                  :<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
                }
                {night?"Dark mode":"Light mode"}
              </span>
              <button onClick={()=>setNight&&setNight(n=>!n)}
                style={{width:38,height:22,borderRadius:11,border:"none",
                  background:night?th.accent:"rgba(0,0,0,0.12)",
                  cursor:"pointer",padding:0,position:"relative",transition:"background .2s",flexShrink:0}}>
                <div style={{position:"absolute",top:3,left:night?18:3,width:16,height:16,borderRadius:"50%",
                  background:"#fff",transition:"left .2s",boxShadow:"0 1px 4px rgba(0,0,0,.2)"}}/>
              </button>
            </div>

            {/* Zoom row */}
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"4px 10px",borderRadius:8,marginBottom:4}}>
              <span style={{fontSize:12,color:th.sidebarTextMuted,display:"flex",alignItems:"center",gap:6}}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>
                Zoom
              </span>
              <div style={{display:"flex",alignItems:"center",gap:4}}>
                <button onClick={()=>setZoom&&setZoom(z=>Math.max(75,z-10))}
                  style={{width:24,height:24,borderRadius:6,border:`1px solid ${th.sidebarBorder}`,background:"none",
                    color:th.sidebarTextMuted,cursor:"pointer",fontSize:14,display:"flex",alignItems:"center",justifyContent:"center"}}
                  className="btn-ghost">−</button>
                <span style={{minWidth:36,textAlign:"center",color:th.sidebarText,fontSize:11,fontWeight:600}}>{zoom}%</span>
                <button onClick={()=>setZoom&&setZoom(z=>Math.min(150,z+10))}
                  style={{width:24,height:24,borderRadius:6,border:`1px solid ${th.sidebarBorder}`,background:"none",
                    color:th.sidebarTextMuted,cursor:"pointer",fontSize:14,display:"flex",alignItems:"center",justifyContent:"center"}}
                  className="btn-ghost">+</button>
              </div>
            </div>

            {/* New Project CTA */}
            <button onClick={()=>{onAddProject();closeMobile();}}
              style={{width:"100%",padding:"9px 0",borderRadius:8,border:"none",
                background:th.accent,color:"#fff",cursor:"pointer",fontSize:13,fontWeight:600,
                display:"flex",alignItems:"center",justifyContent:"center",gap:6,
                boxShadow:"0 2px 8px rgba(79,110,232,.3)",transition:"opacity .15s"}}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              New Project
            </button>

            {/* Sign out */}
            <button
              style={{width:"100%",padding:"7px 10px",borderRadius:8,border:"none",background:"none",
                color:th.sidebarTextMuted,cursor:"pointer",fontSize:12,display:"flex",alignItems:"center",gap:7,
                marginTop:2,transition:"color .12s"}}
              className="btn-ghost">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
              </svg>
              Sign Out
            </button>
          </>
        ):(
          /* Icon-mode bottom buttons — same order as expanded: theme, zoom, new project, sign out */
          <>
            <button onClick={()=>setNight&&setNight(n=>!n)} title={iconMode?(night?"Light mode":"Dark mode"):undefined}
                style={{width:"100%",height:34,borderRadius:8,border:`1px solid ${th.sidebarBorder}`,background:"none",
                  color:th.sidebarTextMuted,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}>
                {night
                  ?<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
                  :<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z"/></svg>
                }
            </button>
            <div title={iconMode?`Zoom ${zoom}%`:undefined} style={{width:"100%",height:34,borderRadius:8,border:`1px solid ${th.sidebarBorder}`,display:"flex",alignItems:"center",justifyContent:"center",gap:2}}>
                <button onClick={()=>setZoom&&setZoom(z=>Math.max(75,z-10))}
                  style={{flex:1,height:"100%",background:"none",border:"none",color:th.sidebarTextMuted,cursor:"pointer",fontSize:13,display:"flex",alignItems:"center",justifyContent:"center"}}
                  className="btn-ghost">−</button>
                <button onClick={()=>setZoom&&setZoom(z=>Math.min(150,z+10))}
                  style={{flex:1,height:"100%",background:"none",border:"none",color:th.sidebarTextMuted,cursor:"pointer",fontSize:13,display:"flex",alignItems:"center",justifyContent:"center"}}
                  className="btn-ghost">+</button>
            </div>
            <button title={iconMode?"New Project":undefined} onClick={()=>{onAddProject();closeMobile();}}
                style={{width:"100%",height:36,borderRadius:8,border:"none",
                  background:th.accent,color:"#fff",cursor:"pointer",
                  display:"flex",alignItems:"center",justifyContent:"center",
                  boxShadow:"0 2px 6px rgba(79,110,232,.3)"}}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            </button>
            <button title={iconMode?"Sign Out":undefined}
                style={{width:"100%",height:34,borderRadius:8,border:"none",background:"none",
                  color:th.sidebarTextMuted,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}
                className="btn-ghost">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
                </svg>
            </button>
          </>
        )}

      </div>
    </div>
  );

  if(isSmall){
    return(
      <>
        {!navCollapsed&&<div className="mobile-drawer-overlay" onClick={closeMobile}/>}
        <div style={{position:"fixed",left:0,top:0,bottom:0,zIndex:2001,transform:navCollapsed?"translateX(-100%)":"translateX(0)",transition:"transform .25s cubic-bezier(.4,0,.2,1)",width:W}}>
          {sidebarContent}
        </div>
      </>
    );
  }
  return <div style={{display:"flex",alignSelf:"stretch",flexShrink:0}}>{sidebarContent}</div>;
}

// ─── MANAGE GROUPS MODAL ─────────────────────────────────────────────────────
function ManageGroupsModal({project,onUpdateProject,onClose}){
  const th=useTheme();
  const tIS=mkIS(th);
  const [groups,setGroups]=useState(project.groups||["General"]);
  const [newName,setNewName]=useState("");
  const [editing,setEditing]=useState(null); // {idx, value}
  const renamesRef=useRef({}); // track renames by user edit (oldName -> newName) so reorder doesn't break detection
  useEffect(()=>{renamesRef.current={};},[]); // reset when modal opens

  const save=()=>{
    // Build final groups: include any in-progress edit if user didn't blur first
    let finalGroups=groups;
    if(editing!==null){
      const newVal=editing.value.trim();
      if(newVal) finalGroups=groups.map((g,i)=>i===editing.idx?newVal:g);
    }
    // Renames: only those we tracked when user actually edited a label (not from index comparison, so reorder is safe)
    const renames={...renamesRef.current};
    if(editing!==null){
      const oldName=groups[editing.idx];
      const newVal=editing.value.trim();
      if(oldName&&newVal&&oldName!==newVal) renames[oldName]=newVal;
    }
    // Update group on every task (and all nested children) that had an old name
    const applyRenames=(ts)=>ts.map(t=>{
      const newGroup=renames[t.group]!=null?renames[t.group]:t.group;
      return{...t,group:newGroup,children:applyRenames(t.children||[])};
    });
    const tasks=Object.keys(renames).length>0?applyRenames(project.tasks):project.tasks;
    onUpdateProject({...project,groups:finalGroups,tasks});
    onClose();
  };

  const commitEdit=(idx)=>{
    if(!editing||editing.idx!==idx)return;
    const val=editing.value.trim();
    const oldName=groups[idx];
    if(oldName&&val&&oldName!==val) renamesRef.current[oldName]=val;
    if(val)setGroups(g=>g.map((x,i)=>i===idx?val:x));
    setEditing(null);
  };

  const addGroup=()=>{
    const n=newName.trim();
    if(!n||groups.includes(n))return;
    setGroups(g=>[...g,n]);
    setNewName("");
  };

  const removeGroup=(idx)=>{
    if(groups.length<=1)return; // keep at least one
    setGroups(g=>g.filter((_,i)=>i!==idx));
  };

  const move=(idx,dir)=>{
    const next=[...groups];
    const swap=idx+dir;
    if(swap<0||swap>=next.length)return;
    [next[idx],next[swap]]=[next[swap],next[idx]];
    setGroups(next);
  };

  return(
    <Modal onClose={onClose} width={440} footer={
      <div style={{display:"flex",gap:9,justifyContent:"flex-end",padding:"12px 16px 20px",borderTop:`1px solid ${th.border}`,flexShrink:0,background:th.modalBg}}>
        <button onClick={onClose} style={{padding:"10px 14px",borderRadius:9,border:`1px solid ${th.borderSub}`,background:"none",color:th.textSub,cursor:"pointer",fontSize:12,minHeight:44}}>Cancel</button>
        <button onClick={save} style={{padding:"10px 18px",borderRadius:9,border:"none",background:th.accent,color:"#fff",cursor:"pointer",fontSize:12,fontWeight:700,minHeight:44}}>Save</button>
      </div>
    }>
      <ModalHeader title="Manage Groups / Sections" icon="📂" onClose={onClose}/>
      <div style={{display:"flex",flexDirection:"column",gap:6,marginBottom:16}}>
        {groups.map((g,i)=>(
          <div key={i} style={{display:"flex",alignItems:"center",gap:6,padding:"6px 10px",borderRadius:8,border:`1px solid ${th.border}`,background:th.panelBg}}>
            <div style={{display:"flex",flexDirection:"column",gap:1,marginRight:2}}>
              <button onClick={()=>move(i,-1)} className="btn-ghost" style={{background:"none",border:"none",color:th.textFaint,cursor:"pointer",fontSize:9,padding:"0 3px",lineHeight:1}}>▲</button>
              <button onClick={()=>move(i,1)}  className="btn-ghost" style={{background:"none",border:"none",color:th.textFaint,cursor:"pointer",fontSize:9,padding:"0 3px",lineHeight:1}}>▼</button>
            </div>
            {editing?.idx===i
              ?<input autoFocus value={editing.value} onChange={e=>setEditing(v=>({...v,value:e.target.value}))}
                  onBlur={()=>commitEdit(i)} onKeyDown={e=>{if(e.key==="Enter")commitEdit(i);if(e.key==="Escape")setEditing(null);}}
                  style={{...tIS,flex:1,height:26,fontSize:12,padding:"3px 8px"}}/>
              :<span style={{flex:1,fontSize:12,color:th.textPrimary,fontWeight:500,cursor:"text"}}
                  onClick={()=>setEditing({idx:i,value:g})}>{g}</span>
            }
            <button onClick={()=>setEditing({idx:i,value:g})} className="btn-ghost"
              style={{background:"none",border:"none",color:th.textMuted,cursor:"pointer",fontSize:11,padding:"2px 5px",borderRadius:4}}>✏️</button>
            <button onClick={()=>removeGroup(i)} className="btn-ghost" disabled={groups.length<=1}
              style={{background:"none",border:"none",color:groups.length<=1?th.textFaint:"#ef4444",cursor:groups.length<=1?"not-allowed":"pointer",fontSize:11,padding:"2px 5px",borderRadius:4}}>✕</button>
          </div>
        ))}
      </div>
      <div style={{display:"flex",gap:7,paddingBottom:8}}>
        <input value={newName} onChange={e=>setNewName(e.target.value)} placeholder="New group name…"
          onKeyDown={e=>e.key==="Enter"&&addGroup()}
          style={{...tIS,flex:1,height:36,fontSize:12}}/>
        <button onClick={addGroup} disabled={!newName.trim()||groups.includes(newName.trim())}
          style={{padding:"5px 14px",borderRadius:7,border:"none",background:newName.trim()&&!groups.includes(newName.trim())?th.accent:th.border,color:"#fff",cursor:"pointer",fontSize:12,fontWeight:600,flexShrink:0,minHeight:36}}>
          + Add
        </button>
      </div>
    </Modal>
  );
}

// ─── MANAGE TYPES MODAL ───────────────────────────────────────────────────────
const TYPE_ICONS=["✅","⚡","📖","◎","🐛","⚑","◆","🔧","📌","🎯","🚀","💡","🔥","⭐","🏷️","📋"];
const TYPE_COLORS=["#3b82f6","#8b5cf6","#10b981","#64748b","#ef4444","#f59e0b","#ec4899","#1d4ed8","#6d28d9","#047857","#334155","#b91c1c","#b45309","#9d174d","#0369a1","#065f46","#4f46e5","#0f766e"];

function ManageTypesModal({project,onUpdateProject,onClose}){
  const th=useTheme();
  const tIS=mkIS(th);
  const [types,setTypes]=useState(project.taskTypes||["Epic","Story","Task","Subtask","Bug","Spike","Milestone"]);
  const [meta,setMeta]=useState(project.typeMeta||TYPE_META);
  const [editing,setEditing]=useState(null); // idx being edited
  const [newType,setNewType]=useState({name:"",icon:"🔧",color:"#1d4ed8"});

  const updateMeta=(name,key,val)=>setMeta(m=>({...m,[name]:{...m[name],[key]:val}}));

  const addType=()=>{
    const n=newType.name.trim();
    if(!n||types.includes(n))return;
    setTypes(t=>[...t,n]);
    setMeta(m=>({...m,[n]:{icon:newType.icon,color:newType.color}}));
    setNewType({name:"",icon:"🔧",color:"#1d4ed8"});
  };

  const removeType=(idx)=>{
    const name=types[idx];
    if(["Task","Epic","Story","Bug","Milestone"].includes(name))return; // protect core types
    setTypes(t=>t.filter((_,i)=>i!==idx));
    setMeta(m=>{const next={...m};delete next[name];return next;});
  };

  const save=()=>{
    onUpdateProject({...project,taskTypes:types,typeMeta:meta});
    onClose();
  };

  return(
    <Modal onClose={onClose} width={500} footer={
      <div style={{display:"flex",gap:9,justifyContent:"flex-end",padding:"12px 16px 20px",borderTop:`1px solid ${th.border}`,flexShrink:0,background:th.modalBg}}>
        <button onClick={onClose} style={{padding:"10px 14px",borderRadius:9,border:`1px solid ${th.borderSub}`,background:"none",color:th.textSub,cursor:"pointer",fontSize:12,minHeight:44}}>Cancel</button>
        <button onClick={save} style={{padding:"10px 18px",borderRadius:9,border:"none",background:th.accent,color:"#fff",cursor:"pointer",fontSize:12,fontWeight:700,minHeight:44}}>Save</button>
      </div>
    }>
      <ModalHeader title="Manage Task Types" icon="🏷️" onClose={onClose}/>
      <div style={{display:"flex",flexDirection:"column",gap:6,marginBottom:16}}>
        {types.map((name,i)=>{
          const m=meta[name]||{icon:"✅",color:"#047857"};
          const isCore=["Task","Epic","Story","Bug","Milestone"].includes(name);
          const isEditing=editing===i;
          return(
            <div key={i} style={{display:"flex",alignItems:"center",gap:8,padding:"7px 10px",borderRadius:8,border:`1px solid ${isEditing?th.accent:th.border}`,background:th.panelBg}}>
              <select value={m.icon} onChange={e=>updateMeta(name,"icon",e.target.value)}
                style={{...tIS,width:54,height:28,fontSize:14,padding:"2px 4px",textAlign:"center"}}>
                {TYPE_ICONS.map(ic=><option key={ic} value={ic}>{ic}</option>)}
              </select>
              <span style={{flex:1,fontSize:12,color:th.textPrimary,fontWeight:600}}>{m.icon} {name}</span>
              <div style={{display:"flex",gap:3,flexWrap:"wrap",maxWidth:120}}>
                {TYPE_COLORS.map(c=>(
                  <button key={c} onClick={()=>updateMeta(name,"color",c)}
                    style={{width:14,height:14,borderRadius:3,background:c,border:`2px solid ${m.color===c?"#fff":"transparent"}`,cursor:"pointer",outline:m.color===c?`2px solid ${c}`:"none",outlineOffset:1}}/>
                ))}
              </div>
              <button onClick={()=>removeType(i)} disabled={isCore} title={isCore?"Core type — cannot delete":"Remove type"}
                className="btn-ghost"
                style={{background:"none",border:"none",color:isCore?th.textFaint:"#ef4444",cursor:isCore?"not-allowed":"pointer",fontSize:11,padding:"2px 5px",borderRadius:4,flexShrink:0}}>✕</button>
            </div>
          );
        })}
      </div>
      <div style={{padding:"10px",borderRadius:8,border:`1px solid ${th.border}`,background:th.panelBg,marginBottom:8}}>
        <div style={{fontSize:10,fontWeight:700,color:th.textMuted,textTransform:"uppercase",letterSpacing:.7,marginBottom:8}}>Add New Type</div>
        <div style={{display:"flex",gap:7,alignItems:"center",flexWrap:"wrap"}}>
          <select value={newType.icon} onChange={e=>setNewType(v=>({...v,icon:e.target.value}))}
            style={{...tIS,width:54,height:36,fontSize:14,padding:"2px 4px",textAlign:"center"}}>
            {TYPE_ICONS.map(ic=><option key={ic} value={ic}>{ic}</option>)}
          </select>
          <input value={newType.name} onChange={e=>setNewType(v=>({...v,name:e.target.value}))}
            placeholder="Type name…" onKeyDown={e=>e.key==="Enter"&&addType()}
            style={{...tIS,flex:1,minWidth:80,height:36,fontSize:12}}/>
          <div style={{display:"flex",gap:3,flexWrap:"wrap",maxWidth:100}}>
            {TYPE_COLORS.map(c=>(
              <button key={c} onClick={()=>setNewType(v=>({...v,color:c}))}
                style={{width:14,height:14,borderRadius:3,background:c,border:`2px solid ${newType.color===c?"#fff":"transparent"}`,cursor:"pointer",outline:newType.color===c?`2px solid ${c}`:"none",outlineOffset:1}}/>
            ))}
          </div>
          <button onClick={addType} disabled={!newType.name.trim()||types.includes(newType.name.trim())}
            style={{padding:"8px 12px",borderRadius:6,border:"none",background:newType.name.trim()&&!types.includes(newType.name.trim())?th.accent:th.border,color:"#fff",cursor:"pointer",fontSize:11,fontWeight:600,flexShrink:0,whiteSpace:"nowrap",minHeight:36}}>
            + Add
          </button>
        </div>
      </div>
    </Modal>
  );
}

// ─── TASK LIST VIEW ───────────────────────────────────────────────────────────
function TaskListView({project,members,onUpdateProject,csvHandlers}){
  const th=useTheme();
  const tIS=mkIS(th), tSS=mkSS(th);
  const [search,setSearch]=useState("");
  const [filterS,setFilterS]=useState("All");
  const [filterP,setFilterP]=useState("All");
  const [filterType,setFilterType]=useState("All");
  const [filterAssignee,setFilterAssignee]=useState("All");
  const [filterOverdue,setFilterOverdue]=useState(false);
  const [mobileFilterOpen,setMobileFilterOpen]=useState(false);
  const mobileFilterRef=useRef(null);
  const [collapsed,setCollapsed]=useState({});  // group collapse state — empty = all open
  // Pre-expand all tasks that have children so the view is fully expanded by default
  const [expanded,setExpanded]=useState(()=>{
    const ids=collectAll(project.tasks).filter(t=>(t.children||[]).length>0).map(t=>t.id);
    return Object.fromEntries(ids.map(id=>[id,true]));
  });
  const pushModal=useProjectModal();
  const initFilter=useContext(TaskFilterCtx);
  const [modal,setModalRaw]=useState(null);
  useEffect(()=>{
    if(initFilter){
      if(initFilter.filterS)setFilterS(initFilter.filterS);
      if(initFilter.filterOverdue)setFilterOverdue(initFilter.filterOverdue);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[]);
  useEffect(()=>{
    if(!mobileFilterOpen)return;
    const h=(e)=>{if(mobileFilterRef.current&&!mobileFilterRef.current.contains(e.target))setMobileFilterOpen(false);};
    document.addEventListener("mousedown",h);return()=>document.removeEventListener("mousedown",h);
  },[mobileFilterOpen]);
  const setModal=(m)=>{
    setModalRaw(m);
    if(m)pushModal&&pushModal({m,project,groups,taskTypes,typeMeta,members,
      onSave:(form)=>{saveTask(form,m.parentId,m);setModalRaw(null);pushModal&&pushModal(null);},
      onDelete:(id)=>{deleteTask(id);setModalRaw(null);pushModal&&pushModal(null);},
      onClose:()=>{setModalRaw(null);pushModal&&pushModal(null);}});
    else pushModal&&pushModal(null);
  };
  const groups=useMemo(()=>project.groups||[...new Set(project.tasks.map(t=>t.group).filter(Boolean)),"General"],[project.groups,project.tasks]);
  const taskTypes=project.taskTypes||TASK_TYPES;
  const typeMeta=project.typeMeta||TYPE_META;
  const memberMap=useMemo(()=>{const m={};members.forEach(x=>m[x.id]=x);return m;},[members]);

  // ── Drag-to-reorder state ──
  const [dragId,setDragId]=useState(null);      // id of task being dragged
  const [dragOverId,setDragOverId]=useState(null); // id of task being hovered over
  const dragGroup=useRef(null);                  // group of the dragged task

  const startDrag=(e,t)=>{
    e.preventDefault();
    e.stopPropagation();
    setDragId(t.id);
    dragGroup.current=t.group||"General";
    const onUp=()=>{
      setDragId(id=>{
        setDragOverId(overId=>{
          if(id&&overId&&id!==overId){
            // Reorder project.tasks — only top-level within same group
            const tasks=[...project.tasks];
            const fromIdx=tasks.findIndex(x=>x.id===id);
            const toIdx=tasks.findIndex(x=>x.id===overId);
            if(fromIdx!==-1&&toIdx!==-1){
              const [moved]=tasks.splice(fromIdx,1);
              tasks.splice(toIdx,0,moved);
              onUpdateProject({...project,tasks});
            }
          }
          return null;
        });
        return null;
      });
      dragGroup.current=null;
      window.removeEventListener("mouseup",onUp);
    };
    window.addEventListener("mouseup",onUp);
  };

  const today=new Date(); today.setHours(0,0,0,0);
  const matchTask=(t)=>{
    if(search&&!t.name.toLowerCase().includes(search.toLowerCase()))return false;
    if(filterS!=="All"&&t.status!==filterS)return false;
    if(filterP!=="All"&&t.priority!==filterP)return false;
    if(filterType!=="All"&&t.type!==filterType)return false;
    if(filterAssignee!=="All"&&t.assigneeId!==filterAssignee)return false;
    if(filterOverdue&&!(t.endDate&&new Date(t.endDate)<today&&t.status!=="Done"))return false;
    return true;
  };
  const filterTree=(tasks)=>{
    return tasks.flatMap(t=>{
      const filteredChildren=filterTree(t.children||[]);
      const matches=matchTask(t);
      const hasMatchingDescendants=filteredChildren.length>0;
      if(matches||hasMatchingDescendants)return[{...t,children:filteredChildren}];
      return[];
    });
  };
  const filteredTop=useMemo(()=>{
    const hasFilter=search||filterS!=="All"||filterP!=="All"||filterType!=="All"||filterAssignee!=="All"||filterOverdue;
    return hasFilter?filterTree(project.tasks):project.tasks;
  },[project.tasks,search,filterS,filterP,filterType,filterAssignee,filterOverdue]);

  const grouped=useMemo(()=>{
    const m={};
    filteredTop.forEach(t=>{const g=t.group||"General";if(!m[g])m[g]=[];m[g].push(t);});
    return m;
  },[filteredTop]);
  // Use project.groups order so Manage Groups updates reflect; append any task-only groups
  const orderedGroups=useMemo(()=>{
    const keys=Object.keys(grouped);
    if(project.groups&&project.groups.length) return [...project.groups,...keys.filter(g=>!project.groups.includes(g))];
    return keys.length?keys:["General"];
  },[project.groups,grouped]);

  const saveTask=(form,parentId,m)=>{
    let tasks;
    if(m?.mode==="edit") tasks=updateById(project.tasks,form.id,()=>({...form}));
    else if(m?.mode==="newChild"&&parentId) tasks=addChild(project.tasks,parentId,{...form,id:"t"+uid()});
    else tasks=[...project.tasks,{...form,id:"t"+uid()}];
    // Sort + propagate parent dates from children
    tasks=normalizeTaskTree(tasks);
    const updGroups=form.group&&!groups.includes(form.group)?[...groups,form.group]:groups;
    onUpdateProject({...project,tasks,groups:updGroups});
  };
  const deleteTask=(id)=>onUpdateProject({...project,tasks:normalizeTaskTree(deleteById(project.tasks,id))});
  const toggleExpand=(id)=>setExpanded(e=>({...e,[id]:!e[id]}));
  const mobileCOL="1fr 80px 28px";

  const renderRows=(tasks,depth=0)=>tasks.map((t,ti)=>{
    const meta=(typeMeta||TYPE_META)[t.type]||(typeMeta||TYPE_META).Task||TYPE_META.Task;
    const m=memberMap[t.assigneeId];
    const hasKids=(t.children||[]).length>0;
    const isExp=expanded[t.id];
    const pl=20+depth*22;
    const doneSubs=(t.children||[]).filter(c=>c.status==="Done").length;
    const isDone=t.status==="Done";
    const isOverdue=t.endDate&&new Date(t.endDate)<new Date()&&t.status!=="Done";

    const STATUS_PILL={
      "To Do":     {bg:th.night?"rgba(156,163,175,0.15)":"rgba(156,163,175,0.12)", color:"#9ca3af"},
      "In Progress":{bg:th.night?"rgba(59,130,246,0.2)":"#dbeafe",  color:"#2563eb"},
      "In Review": {bg:th.night?"rgba(245,158,11,0.2)":"#fef3c7",  color:"#d97706"},
      "Done":      {bg:th.night?"rgba(34,197,94,0.2)":"#dcfce7",   color:"#16a34a"},
      "Blocked":   {bg:th.night?"rgba(239,68,68,0.2)":"#fee2e2",   color:"#dc2626"},
    };
    const sp=STATUS_PILL[t.status]||STATUS_PILL["To Do"];

    const PRIORITY_DOT={"Urgent":"#ef4444","High":"#f97316","Normal":"#3b82f6","Low":"#9ca3af"};
    const prioColor=PRIORITY_DOT[t.priority]||"#9ca3af";

    return(
      <div key={t.id}>
        <div className="row-hover"
          style={{display:"flex",alignItems:"center",
            padding:`0 16px 0 ${pl}px`,
            minHeight:depth===0?46:40,
            borderBottom:`1px solid ${th.border}22`,
            background:dragId===t.id?"rgba(96,165,250,0.06)":"transparent",
            borderTop:dragOverId===t.id&&dragId!==t.id?`2px solid ${th.accent}`:"2px solid transparent",
            cursor:"pointer",gap:0,transition:"background .1s",
            opacity:dragId===t.id?0.5:1,
          }}
          onMouseEnter={()=>{if(dragId&&depth===0&&(t.group||"General")===dragGroup.current)setDragOverId(t.id);}}
          onMouseLeave={()=>{if(dragId)setDragOverId(null);}}
          onClick={()=>setModal({mode:"edit",task:t})}>

          {/* Drag handle — depth 0, desktop only */}
          {depth===0&&!isSmall&&!toolbarCompact?(
            <div
              onMouseDown={e=>startDrag(e,t)}
              onClick={e=>e.stopPropagation()}
              style={{width:18,height:30,display:"flex",alignItems:"center",justifyContent:"center",
                cursor:"grab",flexShrink:0,marginLeft:-4,marginRight:4,
                color:th.textFaint,opacity:.5,userSelect:"none"}}
              title="Drag to reorder">
              <svg width="10" height="14" viewBox="0 0 10 14" fill="currentColor">
                <circle cx="2.5" cy="2.5" r="1.5"/><circle cx="7.5" cy="2.5" r="1.5"/>
                <circle cx="2.5" cy="7" r="1.5"/><circle cx="7.5" cy="7" r="1.5"/>
                <circle cx="2.5" cy="11.5" r="1.5"/><circle cx="7.5" cy="11.5" r="1.5"/>
              </svg>
            </div>
          ):(
            <div style={{width:depth===0&&!isSmall&&!toolbarCompact?18:0,flexShrink:0}}/>
          )}
          <div style={{width:22,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}
            onClick={hasKids?e=>{e.stopPropagation();toggleExpand(t.id);}:undefined}>
            {hasKids
              ?<span style={{color:th.textFaint,fontSize:9,cursor:"pointer",userSelect:"none",
                  transition:"transform .15s",display:"inline-block",transform:isExp?"rotate(90deg)":"rotate(0deg)"}}>▶</span>
              :<span/>}
          </div>

          {/* Type color bar + icon */}
          <div style={{display:"flex",alignItems:"center",gap:6,marginRight:10,flexShrink:0}}>
            <div style={{width:3,height:depth===0?26:20,borderRadius:2,background:meta.color,flexShrink:0}}/>
            <span style={{fontSize:13,flexShrink:0,opacity:.85}}>{meta.icon}</span>
          </div>

          {/* Name + child count + overdue badge */}
          <div style={{flex:1,minWidth:0,display:"flex",flexDirection:"column",justifyContent:"center",gap:1}}>
            <div style={{display:"flex",alignItems:"center",gap:7,minWidth:0}}>
              <span style={{
                fontSize:depth===0?13:12,
                color:isDone?th.textFaint:(depth===0?th.textPrimary:th.textSub),
                fontWeight:depth===0?600:400,
                overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",
                textDecoration:isDone?"line-through":"none",
              }}>{t.name}</span>
              {hasKids&&(
                <span style={{fontSize:9,fontWeight:700,color:th.textFaint,
                  background:th.night?"rgba(255,255,255,0.08)":th.border,
                  padding:"1px 6px",borderRadius:10,flexShrink:0,whiteSpace:"nowrap"}}>
                  {doneSubs}/{(t.children||[]).length}
                </span>
              )}
            </div>
            {t.startDate&&t.endDate&&(
              <span style={{
                fontSize:9,color:th.textFaint,whiteSpace:"nowrap",
                fontWeight:400,lineHeight:1,
              }}>
                {new Date(t.startDate).toLocaleDateString("en-GB",{day:"numeric",month:"short"})}
                {" – "}
                {new Date(t.endDate).toLocaleDateString("en-GB",{day:"numeric",month:"short"})}
              </span>
            )}
          </div>

          {/* Due date — desktop only */}
          {!(isSmall||toolbarCompact)&&depth===0&&(
            <div style={{width:88,flexShrink:0,paddingRight:10,display:"flex",justifyContent:"flex-end"}}>
              {t.endDate?(
                <span style={{
                  fontSize:10,fontWeight:600,padding:"2px 7px",borderRadius:8,whiteSpace:"nowrap",
                  background:isOverdue?"#ef444418":new Date(t.endDate)-new Date()<7*86400000&&t.status!=="Done"?"#f9731618":"transparent",
                  color:isOverdue?"#ef4444":new Date(t.endDate)-new Date()<7*86400000&&t.status!=="Done"?"#f97316":th.textFaint,
                }}>
                  {isOverdue?"Overdue ":""}{new Date(t.endDate).toLocaleDateString("en-US",{month:"short",day:"numeric"})}
                </span>
              ):<span style={{fontSize:10,color:th.textFaint}}>—</span>}
            </div>
          )}
          {!(isSmall||toolbarCompact)&&depth>0&&<div style={{width:88,flexShrink:0}}/>}

          {/* Progress mini-bar */}
          {!(isSmall||toolbarCompact)&&depth===0&&(
            <div style={{width:66,flexShrink:0,paddingRight:14,display:"flex",flexDirection:"column",gap:2,alignItems:"flex-end"}}>
              <span style={{fontSize:9,color:th.textFaint,fontWeight:600}}>{t.progress||0}%</span>
              <div style={{width:52,height:3,borderRadius:2,background:th.night?"rgba(255,255,255,0.1)":th.border,overflow:"hidden"}}>
                <div style={{width:`${t.progress||0}%`,height:"100%",borderRadius:2,
                  background:isDone?"#22c55e":meta.color,transition:"width .3s"}}/>
              </div>
            </div>
          )}
          {!(isSmall||toolbarCompact)&&depth>0&&<div style={{width:66,flexShrink:0}}/>}

          {/* Assignee */}
          {!(isSmall||toolbarCompact)&&(
            <div style={{width:140,flexShrink:0,display:"flex",alignItems:"center",gap:6,justifyContent:"flex-end",paddingRight:14}}>
              {m?<>
                <Avatar name={m.avatar} color={m.color} size={20}/>
                <span style={{fontSize:11,color:th.textMuted,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",maxWidth:90}}>{m.name}</span>
              </>:<span style={{fontSize:11,color:th.textFaint}}>—</span>}
            </div>
          )}

          {/* Priority */}
          <div style={{width:76,flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center"}}>
            <span style={{display:"inline-flex",alignItems:"center",gap:5,
              padding:"2px 8px",borderRadius:20,
              background:prioColor+"18",
              fontSize:10,fontWeight:600,color:prioColor,
              whiteSpace:"nowrap"}}>
              <div style={{width:6,height:6,borderRadius:"50%",background:prioColor,flexShrink:0}}/>
              {t.priority}
            </span>
          </div>

          {/* Status pill */}
          <div style={{width:86,flexShrink:0,display:"flex",justifyContent:"flex-end"}}>
            <span style={{display:"inline-flex",alignItems:"center",gap:4,
              padding:"3px 9px",borderRadius:20,
              fontSize:10,fontWeight:600,
              background:sp.bg,color:sp.color,
              whiteSpace:"nowrap"}}>
              {t.status==="In Progress"?"In Progress":t.status==="In Review"?"In Review":t.status}
            </span>
          </div>

          {/* Add child */}
          <button title="Add child task"
            onClick={e=>{e.stopPropagation();setModal({mode:"newChild",parentId:t.id,parentType:t.type});}}
            className="btn-ghost"
            style={{background:"none",border:"none",color:th.textFaint,cursor:"pointer",
              fontSize:15,padding:"2px 4px",borderRadius:4,lineHeight:1,marginLeft:4,flexShrink:0,width:22,
              display:"flex",alignItems:"center",justifyContent:"center"}}>+</button>
        </div>

        {/* Children */}
        {isExp&&hasKids&&(
          <div style={{position:"relative"}}>
            <div style={{position:"absolute",left:pl+28,top:0,bottom:8,width:1,
              background:th.night?"rgba(255,255,255,0.08)":th.border,pointerEvents:"none"}}/>
            {renderRows(t.children||[],depth+1)}
            <div className="btn-ghost"
              style={{padding:`5px 16px 5px ${pl+36}px`,cursor:"pointer",
                display:"flex",alignItems:"center",gap:5,
                borderBottom:`1px solid ${th.night?"rgba(255,255,255,0.04)":"rgba(0,0,0,0.04)"}`}}
              onClick={()=>setModal({mode:"newChild",parentId:t.id,parentType:t.type})}>
              <span style={{color:th.textFaint,fontSize:11}}>+ Add child to <em style={{fontStyle:"normal",color:meta.color}}>{t.name}</em></span>
            </div>
          </div>
        )}
      </div>
    );
  });

  const {isMobile,isTablet}=useBreakpoint();
  const isSmall=isMobile||isTablet;
  const toolbarRef=useRef(null);
  const [toolbarCompact,setToolbarCompact]=useState(false);
  useEffect(()=>{
    const el=toolbarRef.current; if(!el)return;
    const ro=new ResizeObserver(([e])=>setToolbarCompact(e.contentRect.width<900));
    ro.observe(el); return()=>ro.disconnect();
  },[]);

  const filterDefs=[
    {label:"Type",    value:filterType,     set:setFilterType,     opts:taskTypes},
    {label:"Status",  value:filterS,         set:setFilterS,        opts:STATUSES},
    {label:"Priority",value:filterP,         set:setFilterP,        opts:PRIORITIES},
    {label:"Assignee",value:filterAssignee,  set:setFilterAssignee, opts:members.map(m=>({v:m.id,l:m.name}))},
  ];
  const anyFilter=filterType!=="All"||filterS!=="All"||filterP!=="All"||filterAssignee!=="All"||search||filterOverdue;
  const clearFilters=()=>{setFilterType("All");setFilterS("All");setFilterP("All");setFilterAssignee("All");setSearch("");setFilterOverdue(false);};

  return(
    <div style={{display:"flex",flexDirection:"column",height:"100%",overflow:"hidden"}}>

      {/* ── Toolbar: search + filters + expand ── */}
      <div ref={toolbarRef} style={{padding:"8px 14px",borderBottom:`1px solid ${th.border}`,background:th.cardBg,display:"flex",alignItems:"center",gap:8,flexShrink:0}}>

        {/* Search */}
        <div style={{position:"relative",flexShrink:0,width:isMobile?"auto":220,flex:(isSmall||toolbarCompact)?"1":"none"}}>
          <span style={{position:"absolute",left:9,top:"50%",transform:"translateY(-50%)",color:th.textFaint,pointerEvents:"none",display:"flex"}}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          </span>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search tasks…"
            style={{...tIS,paddingLeft:28,height:30,fontSize:12,width:"100%",borderRadius:20,boxSizing:"border-box"}}/>
          {search&&<button onClick={()=>setSearch("")} style={{position:"absolute",right:8,top:"50%",transform:"translateY(-50%)",background:"none",border:"none",color:th.textMuted,cursor:"pointer",fontSize:13,lineHeight:1,padding:0}}>×</button>}
        </div>

        {/* Mobile: filter + overflow button */}
        {(isSmall||toolbarCompact)&&(
          <div ref={mobileFilterRef} style={{position:"relative",flexShrink:0}}>
            <button onClick={()=>setMobileFilterOpen(v=>!v)}
              style={{height:30,padding:"0 10px",borderRadius:20,display:"flex",alignItems:"center",gap:5,
                border:`1px solid ${(mobileFilterOpen||anyFilter)?th.accent:th.border}`,
                background:(mobileFilterOpen||anyFilter)?th.accent+"12":"none",
                color:(mobileFilterOpen||anyFilter)?th.accent:th.textMuted,
                cursor:"pointer",fontSize:11,fontWeight:500,transition:"all .15s"}}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="4" y1="6" x2="20" y2="6"/><line x1="8" y1="12" x2="16" y2="12"/><line x1="11" y1="18" x2="13" y2="18"/></svg>
              Filter{anyFilter&&<span style={{background:th.accent,color:"#fff",borderRadius:20,fontSize:9,fontWeight:700,padding:"1px 5px",marginLeft:2}}>{[filterType,filterS,filterP,filterAssignee].filter(v=>v!=="All").length+(filterOverdue?1:0)}</span>}
            </button>
            {mobileFilterOpen&&(
              <div style={{position:"fixed",top:"auto",right:16,zIndex:9000,width:220,
                background:th.cardBg,border:`1px solid ${th.border}`,
                borderRadius:12,boxShadow:"0 8px 30px rgba(0,0,0,.15)",
                padding:"6px",animation:"fadeIn .12s ease"}}>
                <div style={{padding:"4px 8px 3px",fontSize:9,fontWeight:700,color:th.textFaint,textTransform:"uppercase",letterSpacing:.6}}>Filters</div>
                {[
                  {label:"Type",value:filterType,set:setFilterType,opts:taskTypes},
                  {label:"Status",value:filterS,set:setFilterS,opts:STATUSES},
                  {label:"Priority",value:filterP,set:setFilterP,opts:PRIORITIES},
                  {label:"Assignee",value:filterAssignee,set:setFilterAssignee,opts:members.map(m=>({v:m.id,l:m.name}))},
                ].map(({label,value,set,opts})=>(
                  <div key={label} style={{padding:"4px 8px"}}>
                    <div style={{fontSize:10,color:th.textMuted,marginBottom:3}}>{label}</div>
                    <select value={value} onChange={e=>set(e.target.value)}
                      style={{...tSS,width:"100%",fontSize:12,height:30}}>
                      <option value="All">All {label}s</option>
                      {opts.map(o=>{const v=o.v||o;const l=o.l||o;return <option key={v} value={v}>{l}</option>;})}
                    </select>
                  </div>
                ))}
                <div style={{padding:"4px 8px"}}>
                  <button onClick={()=>setFilterOverdue(v=>!v)}
                    style={{width:"100%",height:30,borderRadius:7,border:`1px solid ${filterOverdue?"#ef4444":th.border}`,
                      background:filterOverdue?"#ef444418":"none",color:filterOverdue?"#ef4444":th.textMuted,
                      cursor:"pointer",fontSize:11,fontWeight:filterOverdue?600:400,
                      display:"flex",alignItems:"center",justifyContent:"center",gap:5}}>
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                    Overdue {filterOverdue?"✓":""}
                  </button>
                </div>
                {anyFilter&&(
                  <div style={{padding:"4px 8px 2px"}}>
                    <button onClick={()=>{clearFilters();setMobileFilterOpen(false);}}
                      style={{width:"100%",height:30,borderRadius:7,border:`1px solid ${th.accent}`,
                        background:th.accent+"15",color:th.accent,cursor:"pointer",fontSize:11,fontWeight:600}}>
                      Clear All Filters
                    </button>
                  </div>
                )}
                <div style={{height:1,background:th.border,margin:"5px 8px"}}/>
                <div style={{padding:"4px 8px 3px",fontSize:9,fontWeight:700,color:th.textFaint,textTransform:"uppercase",letterSpacing:.6}}>View</div>
                {(()=>{
                  const parentIds=collectAll(project.tasks).filter(t=>(t.children||[]).length>0).map(t=>t.id);
                  return(<>
                    <button onClick={()=>{setExpanded(Object.fromEntries(parentIds.map(id=>[id,true])));setMobileFilterOpen(false);}}
                      style={{width:"100%",padding:"7px 10px",border:"none",background:"none",color:th.textPrimary,cursor:"pointer",fontSize:12,textAlign:"left",borderRadius:7}}
                      className="row-hover">Expand All</button>
                    <button onClick={()=>{setExpanded({});setMobileFilterOpen(false);}}
                      style={{width:"100%",padding:"7px 10px",border:"none",background:"none",color:th.textPrimary,cursor:"pointer",fontSize:12,textAlign:"left",borderRadius:7}}
                      className="row-hover">Collapse All</button>
                  </>);
                })()}
              </div>
            )}
          </div>
        )}

        {/* Desktop: filter pills */}
        {!(isSmall||toolbarCompact)&&(<>
          <div style={{width:1,height:18,background:th.border,flexShrink:0}}/>
          <div style={{display:"flex",gap:5,alignItems:"center",flex:1,minWidth:0,flexWrap:"nowrap"}}>
            <FilterPill label="Type"     value={filterType}     opts={taskTypes} onChange={setFilterType}     th={th}/>
            <FilterPill label="Status"   value={filterS}        opts={STATUSES}  onChange={setFilterS}        th={th} colorMap={COLORS_S}/>
            <FilterPill label="Priority" value={filterP}        opts={PRIORITIES} onChange={setFilterP}       th={th} colorMap={COLORS_P}/>
            <FilterPill label="Assignee" value={filterAssignee} opts={members.map(m=>({v:m.id,l:m.name}))} onChange={setFilterAssignee} th={th}/>
            <button onClick={()=>setFilterOverdue(v=>!v)}
              style={{height:28,padding:"0 10px",borderRadius:20,
                border:`1px solid ${filterOverdue?"#ef4444":th.border}`,
                background:filterOverdue?"#ef444418":th.inputBg,
                color:filterOverdue?"#ef4444":th.textMuted,
                cursor:"pointer",fontSize:11,fontWeight:filterOverdue?600:400,
                display:"flex",alignItems:"center",gap:5,flexShrink:0,transition:"all .15s"}}>
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
              Overdue
              {filterOverdue&&<span onClick={e=>{e.stopPropagation();setFilterOverdue(false);}} style={{marginLeft:2,opacity:.7,fontSize:12,lineHeight:1,fontWeight:700}}>×</span>}
            </button>
            {anyFilter&&(
              <button onClick={clearFilters}
                style={{height:28,padding:"0 10px",borderRadius:20,border:`1px solid ${th.accent}`,
                  background:th.accent+"15",color:th.accent,cursor:"pointer",
                  fontSize:11,fontWeight:600,flexShrink:0,display:"flex",alignItems:"center",gap:4}}>
                <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                Clear
              </button>
            )}
          </div>
          <div style={{width:1,height:18,background:th.border,flexShrink:0}}/>
          {(()=>{
            const parentIds=collectAll(project.tasks).filter(t=>(t.children||[]).length>0).map(t=>t.id);
            const allExpanded=parentIds.length>0&&parentIds.every(id=>expanded[id]);
            const allCollapsed=parentIds.length===0||parentIds.every(id=>!expanded[id]);
            return(
              <div style={{display:"flex",gap:4,flexShrink:0}}>
                <button onClick={()=>setExpanded(Object.fromEntries(parentIds.map(id=>[id,true])))}
                  style={{padding:"0 10px",height:28,borderRadius:7,
                    border:`1px solid ${allExpanded?th.accent:th.border}`,
                    background:allExpanded?th.accent+"15":"none",
                    color:allExpanded?th.accent:th.textMuted,
                    cursor:"pointer",fontSize:11,fontWeight:allExpanded?600:400,
                    whiteSpace:"nowrap",transition:"all .15s"}}>
                  Expand All
                </button>
                <button onClick={()=>setExpanded({})}
                  style={{padding:"0 10px",height:28,borderRadius:7,
                    border:`1px solid ${allCollapsed?th.accent:th.border}`,
                    background:allCollapsed?th.accent+"15":"none",
                    color:allCollapsed?th.accent:th.textMuted,
                    cursor:"pointer",fontSize:11,fontWeight:allCollapsed?600:400,
                    whiteSpace:"nowrap",transition:"all .15s"}}>
                  Collapse All
                </button>
              </div>
            );
          })()}
          {csvHandlers&&!(isSmall||toolbarCompact)&&(()=>{
            const [csvOpen,setCsvOpen]=useState(false);
            const csvRef=useRef(null);
            useEffect(()=>{
              if(!csvOpen)return;
              const h=(e)=>{if(csvRef.current&&!csvRef.current.contains(e.target))setCsvOpen(false);};
              document.addEventListener("mousedown",h);return()=>document.removeEventListener("mousedown",h);
            },[csvOpen]);
            return(
              <div ref={csvRef} style={{position:"relative",flexShrink:0,marginLeft:4}}>
                <button onClick={()=>setCsvOpen(v=>!v)}
                  style={{display:"flex",alignItems:"center",gap:4,padding:"0 10px",height:28,borderRadius:7,
                    border:`1px solid ${csvOpen?th.accent:th.border}`,
                    background:csvOpen?th.accent+"12":"none",
                    color:csvOpen?th.accent:th.textMuted,
                    cursor:"pointer",fontSize:11,fontWeight:500,transition:"all .15s"}}>
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
                  </svg>
                  CSV
                </button>
                {csvOpen&&(
                  <div style={{position:"absolute",right:0,top:"calc(100% + 6px)",zIndex:9000,width:190,
                    background:th.cardBg,border:`1px solid ${th.border}`,borderRadius:10,
                    boxShadow:"0 8px 24px rgba(0,0,0,.12)",padding:"5px",animation:"fadeIn .12s ease"}}>
                    <div style={{padding:"3px 10px 3px",fontSize:9,fontWeight:700,color:"#4f6ee8",textTransform:"uppercase",letterSpacing:.7}}>Tasks</div>
                    {[
                      {label:"Import Tasks",isImport:true,onChange:csvHandlers.importTasks},
                      {label:"Export Tasks",onClick:csvHandlers.exportTasks},
                      {label:"Tasks Template",onClick:csvHandlers.templateTasks},
                    ].map(item=>(
                      <label key={item.label} style={{display:"flex",alignItems:"center",gap:8,padding:"6px 10px",
                        borderRadius:7,cursor:"pointer",fontSize:12,color:th.textPrimary,width:"100%"}}
                        className="row-hover"
                        onClick={item.isImport?undefined:()=>{item.onClick?.();setCsvOpen(false);}}>
                        {item.isImport&&<input type="file" accept=".csv" style={{display:"none"}} onChange={e=>{item.onChange?.(e);setCsvOpen(false);}}/>}
                        {item.label}
                      </label>
                    ))}
                  </div>
                )}
              </div>
            );
          })()}
        </>)}
      </div>

      {/* ── Column headers ── */}
      <div style={{display:"flex",alignItems:"center",padding:"0 16px",height:32,
        borderBottom:`1px solid ${th.border}`,
        background:th.night?"rgba(255,255,255,0.02)":th.panelBg||"rgba(0,0,0,0.02)",
        flexShrink:0,gap:0}}>
        {/* drag handle(18) + expand(22) + colorbar+icon(19) */}
        <div style={{width:!(isSmall||toolbarCompact)?18+22+19:22+19,flexShrink:0}}/>
        {/* Name */}
        <div style={{flex:1}}>
          <span style={{color:th.textFaint,fontSize:10,fontWeight:700,textTransform:"uppercase",letterSpacing:.8}}>Name</span>
        </div>
        {/* Due date: width:88 */}
        {!(isSmall||toolbarCompact)&&<div style={{width:88,flexShrink:0,textAlign:"center"}}>
          <span style={{color:th.textFaint,fontSize:10,fontWeight:700,textTransform:"uppercase",letterSpacing:.8}}>Due</span>
        </div>}
        {/* Progress: width:66 */}
        {!(isSmall||toolbarCompact)&&<div style={{width:66,flexShrink:0,textAlign:"center"}}>
          <span style={{color:th.textFaint,fontSize:10,fontWeight:700,textTransform:"uppercase",letterSpacing:.8}}>Progress</span>
        </div>}
        {/* Assignee: width:140 */}
        {!(isSmall||toolbarCompact)&&<div style={{width:140,flexShrink:0,textAlign:"center"}}>
          <span style={{color:th.textFaint,fontSize:10,fontWeight:700,textTransform:"uppercase",letterSpacing:.8}}>Assignee</span>
        </div>}
        {/* Priority */}
        <div style={{width:76,flexShrink:0,textAlign:"center"}}>
          <span style={{color:th.textFaint,fontSize:10,fontWeight:700,textTransform:"uppercase",letterSpacing:.8}}>Priority</span>
        </div>
        {/* Status: width:86 */}
        <div style={{width:86,flexShrink:0,textAlign:"center"}}>
          <span style={{color:th.textFaint,fontSize:10,fontWeight:700,textTransform:"uppercase",letterSpacing:.8}}>Status</span>
        </div>
        {/* Add child button placeholder */}
        <div style={{width:26,flexShrink:0}}/>
      </div>

      <div style={{flex:1,overflowY:"auto",WebkitOverflowScrolling:"touch",background:th.cardBg}}>
        {orderedGroups.map(grp=>{
          const tasks=grouped[grp]||[];
          return(
          <div key={grp}>
            <div style={{display:"flex",alignItems:"center",gap:8,padding:"6px 16px",
              background:th.night?"rgba(255,255,255,0.03)":"rgba(0,0,0,0.025)",
              cursor:"pointer",borderBottom:`1px solid ${th.border}22`,userSelect:"none"}}
              onClick={()=>setCollapsed(c=>({...c,[grp]:!c[grp]}))}>
              <span style={{color:th.textFaint,fontSize:9,transition:"transform .15s",display:"inline-block",
                transform:collapsed[grp]?"rotate(-90deg)":"rotate(0deg)"}}>▼</span>
              <span style={{fontWeight:700,fontSize:11,color:th.textMuted,textTransform:"uppercase",letterSpacing:1}}>{grp}</span>
              <span style={{fontSize:10,color:th.textFaint,fontWeight:500,
                background:th.night?"rgba(255,255,255,0.07)":th.border,
                padding:"0px 7px",borderRadius:10,lineHeight:"18px"}}>{tasks.length}</span>
              <div style={{flex:1,height:1,background:th.night?"rgba(255,255,255,0.07)":th.border,marginLeft:4}}/>
            </div>
            {!collapsed[grp]&&renderRows(tasks)}
            {!collapsed[grp]&&(
              <div className="btn-ghost" style={{padding:"5px 14px 5px 28px",cursor:"pointer",display:"flex",alignItems:"center",gap:5}}
                onClick={()=>setModal({mode:"new",defaultGroup:grp})}>
                <span style={{color:th.textFaint,fontSize:10}}>+ Add task</span>
              </div>
            )}
          </div>
          );})}
        {filteredTop.length===0&&(
<EmptyState type="tasks" title="No tasks yet" subtitle="Create your first task to start tracking work" action={()=>setModal({mode:"new"})} actionLabel="+ New Task"/>
        )}
      </div>

    </div>
  );
}

// ─── ASSIGNEE FILTER BUTTON (for Split view toolbar) ─────────────────────────
function AssigneeFilterButton({members,filterAssignee,setFilterAssignee,th}){
  const [open,setOpen]=useState(false);
  const ref=useRef(null);
  useEffect(()=>{
    if(!open)return;
    const onClick=(e)=>{if(ref.current&&!ref.current.contains(e.target))setOpen(false);};
    document.addEventListener("click",onClick);return()=>document.removeEventListener("click",onClick);
  },[open]);
  const active=filterAssignee!=="All";
  const selected=active?members.find(m=>m.id===filterAssignee):null;
  return(
    <div ref={ref} style={{position:"relative"}}>
      <button onClick={e=>{e.stopPropagation();setOpen(v=>!v);}} title="Filter by assignee"
        style={{padding:"4px 10px",borderRadius:6,border:`1px solid ${active?th.accent:th.border}`,
          background:active?th.accent+"18":"none",color:active?th.accent:th.textMuted,
          cursor:"pointer",fontSize:11,fontWeight:500,display:"flex",alignItems:"center",gap:5,height:28,transition:"all .15s"}}>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
          <path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
        </svg>
        {selected?selected.name:"Assignee"}
        {active&&<span onClick={e=>{e.stopPropagation();setFilterAssignee("All");}} style={{marginLeft:2,opacity:.7,fontSize:12,lineHeight:1}}>×</span>}
      </button>
      {open&&(
        <div style={{
          position:"absolute",top:"calc(100% + 6px)",left:0,
          zIndex:500,minWidth:180,
          background:th.cardBg,
          border:`1px solid ${th.border}`,
          borderRadius:10,
          boxShadow:"0 4px 20px rgba(0,0,0,.12)",
          padding:"4px",
          animation:"fadeIn .1s ease",
        }}>
          <button onClick={()=>{setFilterAssignee("All");setOpen(false);}}
            style={{width:"100%",padding:"7px 10px",border:"none",
              background:filterAssignee==="All"?th.accent+"15":"none",
              color:filterAssignee==="All"?th.accent:th.textPrimary,
              cursor:"pointer",fontSize:12,textAlign:"left",borderRadius:7,
              fontWeight:filterAssignee==="All"?600:400,
              display:"flex",alignItems:"center",gap:8}}>
            <span style={{width:22,height:22,borderRadius:"50%",background:th.border,display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,flexShrink:0}}>All</span>
            All Assignees
          </button>
          {members.map(m=>(
            <button key={m.id} onClick={()=>{setFilterAssignee(m.id);setOpen(false);}}
              style={{width:"100%",padding:"7px 10px",border:"none",
                background:filterAssignee===m.id?th.accent+"15":"none",
                color:filterAssignee===m.id?th.accent:th.textPrimary,
                cursor:"pointer",fontSize:12,textAlign:"left",borderRadius:7,
                fontWeight:filterAssignee===m.id?600:400,
                display:"flex",alignItems:"center",gap:8}}>
              <Avatar name={m.avatar} color={m.color} size={22}/>
              {m.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── CSV MENU — ⋯ dropdown for import/export/template ────────────────────────
function CsvMenu({onImport,onExport,onTemplate,th,align="right"}){
  const [open,setOpen]=useState(false);
  const ref=useRef(null);
  useEffect(()=>{
    if(!open)return;
    const h=(e)=>{if(ref.current&&!ref.current.contains(e.target))setOpen(false);};
    document.addEventListener("mousedown",h);return()=>document.removeEventListener("mousedown",h);
  },[open]);

  const items=[
    {label:"Import CSV",  icon:<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>, isImport:true},
    {label:"Export CSV",  icon:<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>, onClick:onExport},
    {label:"Download Template", icon:<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>, onClick:onTemplate},
  ];

  return(
    <div ref={ref} style={{position:"relative",flexShrink:0}}>
      <button onClick={()=>setOpen(v=>!v)}
        style={{width:28,height:28,display:"flex",alignItems:"center",justifyContent:"center",
          borderRadius:7,border:`1px solid ${open?th.accent:th.border}`,
          background:open?th.accent+"12":"none",
          color:open?th.accent:th.textMuted,
          cursor:"pointer",fontSize:14,fontWeight:700,
          transition:"all .15s",flexShrink:0}}
        title="CSV options">
        ⋯
      </button>
      {open&&(
        <div style={{
          position:"absolute",[align==="right"?"right":"left"]:0,top:"calc(100% + 5px)",
          zIndex:500,minWidth:170,
          background:th.cardBg,border:`1px solid ${th.border}`,
          borderRadius:10,boxShadow:"0 4px 20px rgba(0,0,0,.1)",
          padding:4,animation:"fadeIn .1s ease",
        }}>
          <div style={{padding:"5px 10px 4px",fontSize:9,fontWeight:700,color:th.textFaint,textTransform:"uppercase",letterSpacing:.6}}>CSV</div>
          {items.map(item=>(
            item.isImport
              ? <label key={item.label}
                  style={{display:"flex",alignItems:"center",gap:9,padding:"8px 10px",
                    borderRadius:7,cursor:"pointer",fontSize:12,color:th.textPrimary,
                    width:"100%",boxSizing:"border-box"}}
                  className="row-hover">
                  <span style={{color:th.textMuted,display:"flex"}}>{item.icon}</span>
                  {item.label}
                  <input type="file" accept=".csv" style={{display:"none"}} onChange={(e)=>{onImport(e);setOpen(false);}}/>
                </label>
              : <button key={item.label} onClick={()=>{item.onClick();setOpen(false);}}
                  style={{display:"flex",alignItems:"center",gap:9,padding:"8px 10px",
                    borderRadius:7,border:"none",background:"none",cursor:"pointer",
                    fontSize:12,color:th.textPrimary,width:"100%",textAlign:"left"}}
                  className="row-hover">
                  <span style={{color:th.textMuted,display:"flex"}}>{item.icon}</span>
                  {item.label}
                </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── FILTER PILL — reusable dropdown pill for task filters ───────────────────
function FilterPill({label,value,opts,onChange,colorMap,th}){
  const [open,setOpen]=useState(false);
  const ref=useRef(null);
  const active=value!=="All";
  const selectedLabel=active?(opts.find(o=>(o.v||o)===value)?.l||value):null;
  const activeColor=colorMap?colorMap[value]:null;

  useEffect(()=>{
    if(!open)return;
    const h=(e)=>{if(ref.current&&!ref.current.contains(e.target))setOpen(false);};
    document.addEventListener("mousedown",h);return()=>document.removeEventListener("mousedown",h);
  },[open]);

  return(
    <div ref={ref} style={{position:"relative",flexShrink:0}}>
      <button onClick={()=>setOpen(v=>!v)}
        style={{height:28,padding:"0 10px",borderRadius:20,
          border:`1px solid ${active?(activeColor||th.accent):th.border}`,
          background:active?(activeColor||th.accent)+"18":th.inputBg,
          color:active?(activeColor||th.accent):th.textMuted,
          cursor:"pointer",fontSize:11,fontWeight:active?600:400,
          display:"flex",alignItems:"center",gap:5,
          transition:"all .15s",whiteSpace:"nowrap"}}>
        {label}{active&&<>: <span style={{fontWeight:700}}>{selectedLabel}</span></>}
        {active
          ?<span onClick={e=>{e.stopPropagation();onChange("All");setOpen(false);}}
              style={{marginLeft:2,opacity:.7,fontSize:12,lineHeight:1,fontWeight:700}}>×</span>
          :<svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{opacity:.5}}><polyline points="6 9 12 15 18 9"/></svg>
        }
      </button>
      {open&&(
        <div style={{
          position:"absolute",top:"calc(100% + 5px)",left:0,
          zIndex:1000,minWidth:160,
          background:th.cardBg,
          border:`1px solid ${th.border}`,
          borderRadius:10,
          boxShadow:"0 4px 20px rgba(0,0,0,.1)",
          padding:4,
          animation:"fadeIn .1s ease",
        }}>
          <button onClick={()=>{onChange("All");setOpen(false);}}
            style={{width:"100%",padding:"6px 10px",border:"none",
              background:value==="All"?th.accent+"15":"none",
              color:value==="All"?th.accent:th.textMuted,
              cursor:"pointer",fontSize:12,textAlign:"left",borderRadius:7,
              fontWeight:value==="All"?600:400}}>
            All {label}s
          </button>
          {opts.map(o=>{
            const v=o.v||o; const l=o.l||o;
            const oc=colorMap?colorMap[v]:null;
            const sel=value===v;
            return(
              <button key={v} onClick={()=>{onChange(v);setOpen(false);}}
                style={{width:"100%",padding:"6px 10px",border:"none",
                  background:sel?(oc||th.accent)+"15":"none",
                  color:sel?(oc||th.accent):th.textPrimary,
                  cursor:"pointer",fontSize:12,textAlign:"left",borderRadius:7,
                  fontWeight:sel?600:400,
                  display:"flex",alignItems:"center",gap:7}}>
                {oc&&<span style={{width:7,height:7,borderRadius:"50%",background:oc,flexShrink:0,display:"inline-block"}}/>}
                {l}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}


// Left frozen label column + right scrollable timeline, fully synced.
// All depths visible by default; collapse/expand per row.
const LABEL_W = 220; // px — frozen left column width
const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const dateAt=(dayOffset)=>{const d=new Date(BASE_DATE);d.setDate(d.getDate()+dayOffset);return d;};
const firstDayOfMonth=(dayOffset)=>daysFromBase(new Date(dateAt(dayOffset).getFullYear(),dateAt(dayOffset).getMonth(),1));
// Module-level scroll position memory — persists scroll across tab switches per project
const ganttScrollMemory={};
const ZOOM_CONFIG = {
  Day:  {blockW:40, totalBlocks:183, unit:"day"},   // ~6 months at day resolution
  Week: {blockW:60, totalBlocks:26,  unit:"week"},  // 26 weeks = ~6 months
  Month:{blockW:80, totalBlocks:12,  unit:"month"}, // 12 months
};

function GanttPanel({project,members,onUpdateProject,compact=false,hideLabelColumn=false,collapsed:collapsedProp,setCollapsed:setCollapsedProp,grpCollapsed:grpCollapsedProp,setGrpCollapsed:setGrpCollapsedProp,taskPanelVisible,onToggleTaskPanel,modal:modalProp,setModal:setModalProp,draftTask,filterAssignee:filterAssigneeProp,setFilterAssignee:setFilterAssigneeProp,search:searchProp,setSearch:setSearchProp,taskPanelScrollRef,timelineScrollRef,scrollSyncingRef,onManageGroups,onManageTypes,onTimelineScroll}){
  const th=useTheme();
  const zoomKey=`gantt-zoom-${project.id}`;
  const [zoom,setZoomRaw]=useState(()=>sessionStorage.getItem(zoomKey)||"Week");
  const setZoom=(z)=>{setZoomRaw(z);sessionStorage.setItem(zoomKey,z);};
  const [dragging,setDragging]=useState(null);
  const [showDeps,setShowDeps]=useState(true);
  const [collapsedInternal,setCollapsedInternal]=useState(new Set());
  const [grpCollapsedInternal,setGrpCollapsedInternal]=useState({});
  const collapsed=collapsedProp!==undefined?collapsedProp:collapsedInternal;
  const setCollapsed=setCollapsedProp||setCollapsedInternal;
  const grpCollapsed=grpCollapsedProp!==undefined?grpCollapsedProp:grpCollapsedInternal;
  const setGrpCollapsed=setGrpCollapsedProp||setGrpCollapsedInternal;
  const [modalInternal,setModalInternal]=useState(null);
  const pushModal=useProjectModal();
  const modal=modalProp!==undefined?modalProp:modalInternal;
  const setModalBase=setModalProp||setModalInternal;
  const setModal=(m)=>{
    setModalBase(m);
    if(!setModalProp){
      if(m)pushModal&&pushModal({m,project,groups:allGroups.length?allGroups:["General"],taskTypes,typeMeta,members,
        onSave:(form)=>{saveTask(form,m.parentId,m);setModalBase(null);pushModal&&pushModal(null);},
        onDelete:(id)=>{deleteTask(id);setModalBase(null);pushModal&&pushModal(null);},
        onClose:()=>{setModalBase(null);pushModal&&pushModal(null);}});
      else pushModal&&pushModal(null);
    }
  };
  const [filterAssigneeInternal,setFilterAssigneeInternal]=useState("All");
  const filterAssignee=filterAssigneeProp!==undefined?filterAssigneeProp:filterAssigneeInternal;
  const setFilterAssignee=setFilterAssigneeProp||setFilterAssigneeInternal;
  const [searchInternal,setSearchInternal]=useState("");
  const search=searchProp!==undefined?searchProp:searchInternal;
  const setSearch=setSearchProp||setSearchInternal;
  const internalScrollRef=useRef(null);
  const scrollRef=timelineScrollRef||internalScrollRef;   // timeline scroll container
  const scrollKey=`gantt-scroll-${project.id}`;

  // Restore saved scroll position, or scroll to today on first mount
  useEffect(()=>{
    const el=scrollRef.current;
    if(!el)return;
    const timer=setTimeout(()=>{
      const saved=sessionStorage.getItem(scrollKey);
      if(saved!==null){
        try{const {left,top}=JSON.parse(saved);el.scrollLeft=left||0;el.scrollTop=top||0;}
        catch{el.scrollLeft=parseInt(saved,10);}
      } else {
        // No saved state — start at 0,0
        el.scrollLeft=0;
        el.scrollTop=0;
      }
    },120);
    return()=>clearTimeout(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[]);
  const labelRef=useRef(null);    // label column scroll (synced)
  const headerMirrorRef=useRef(null); // frozen header inner div — mirrors horizontal scroll
  const [timelineContainerW,setTimelineContainerW]=useState(null);
  useEffect(()=>{
    const el=scrollRef.current;if(!el)return;
    const measure=()=>{const w=el.clientWidth;if(w>0)setTimelineContainerW(w);};
    const ro=new ResizeObserver(entries=>{const w=entries[0]?.contentRect?.width;if(w!=null)setTimelineContainerW(w);});
    ro.observe(el);
    measure();
    const t=setTimeout(measure,50);
    return()=>{clearTimeout(t);ro.disconnect();};
  },[taskPanelVisible,hideLabelColumn]);

  const memberMap=useMemo(()=>{const m={};members.forEach(x=>m[x.id]=x);return m;},[members]);
  const typeMeta=project.typeMeta||TYPE_META;
  const filterTreeByAssignee=(tasks)=>{
    return tasks.flatMap(t=>{
      const filteredChildren=filterTreeByAssignee(t.children||[]);
      const matches=t.assigneeId===filterAssignee;
      const hasMatchingDescendants=filteredChildren.length>0;
      if(matches||hasMatchingDescendants)return[{...t,children:filteredChildren}];
      return[];
    });
  };
  const filterTreeBySearch=(tasks,ql)=>{
    return tasks.flatMap(t=>{
      const filteredChildren=filterTreeBySearch(t.children||[],ql);
      const matches=t.name.toLowerCase().includes(ql);
      const hasMatchingDescendants=filteredChildren.length>0;
      if(matches||hasMatchingDescendants)return[{...t,children:filteredChildren}];
      return[];
    });
  };
  const filteredTasks=useMemo(()=>{
    let out=project.tasks;
    if(filterAssignee&&filterAssignee!=="All")out=filterTreeByAssignee(out);
    if(search)out=filterTreeBySearch(out,search.toLowerCase());
    return out;
  },[project.tasks,filterAssignee,search]);
  const grouped=useMemo(()=>{
    const m={};
    filteredTasks.forEach(t=>{const g=t.group||"General";if(!m[g])m[g]=[];m[g].push(t);});
    return m;
  },[filteredTasks]);
  // Use project.groups order so Manage Groups updates reflect
  const orderedGroups=useMemo(()=>{
    const keys=Object.keys(grouped);
    if(project.groups?.length) return [...project.groups,...keys.filter(g=>!project.groups.includes(g))];
    return keys.length?keys:["General"];
  },[project.groups,grouped]);

  // Build flat rows — walk full tree in orderedGroups order
  const flatRows=useMemo(()=>{
    const rows=[];
    orderedGroups.forEach(g=>{
      const items=grouped[g]||[];
      rows.push({type:"group",key:g,label:g});
      if(grpCollapsed[g])return;
      const walk=(tasks,depth)=>{
        tasks.forEach(t=>{
          rows.push({type:"task",task:t,depth});
          if(!collapsed.has(t.id)&&(t.children||[]).length>0){
            walk(t.children,depth+1);
          }
        });
      };
      walk(items,0);
    });
    return rows;
  },[orderedGroups,grouped,grpCollapsed,collapsed]);

  // Sync vertical scroll between label/task panel and timeline panes.
  // The Gantt date header uses position:sticky inside the scrollable div — it does NOT consume
  // scroll space, so scrollTop=0 means "first row" in both panes. No offset is needed.
  const internalSyncingRef=useRef(false);
  const syncingRef=scrollSyncingRef||internalSyncingRef;
  const syncScroll=(src,dst)=>e=>{
    if(syncingRef.current)return;
    const top=e.currentTarget.scrollTop;
    if(dst?.current){
      syncingRef.current=true;
      dst.current.scrollTop=top;
      requestAnimationFrame(()=>{syncingRef.current=false;});
    }
  };

  // Drag handlers — move, resize-start (left edge), resize-end (right edge)
  // Supports both mouse and touch events
  useEffect(()=>{
    if(!dragging)return;
    const z=ZOOM_CONFIG[zoom]||ZOOM_CONFIG.Week;
    const dpb=z.unit==="day"?1:z.unit==="week"?7:30;
    const daysPerPx=dpb/z.blockW;
    const memberMap={};members.forEach(m=>memberMap[m.id]=m);

    // Holiday-aware working day count for a task
    const taskWorkingDays=(t,sd,ed)=>{
      const assignee=memberMap[t.assigneeId];
      const hols=buildHolidaySet(project,assignee);
      let c=1;const d=new Date(parseDate(sd));const end=new Date(parseDate(ed));
      while(d<end){d.setDate(d.getDate()+1);if(!isWeekend(d)&&!hols.has(toISO(d)))c++;}
      return Math.max(1,c);
    };

    const getClientX=(e)=>e.touches?e.touches[0].clientX:e.clientX;

    const onMove=(e)=>{
      if(e.cancelable)e.preventDefault();
      const dd=Math.round((getClientX(e)-dragging.startX)*daysPerPx);
      const updated=updateById(project.tasks,dragging.id,t=>{
        if(dragging.dtype==="move"){
          const newStart=addCalendarDays(dragging.origStart,dd);
          const span=taskCalendarSpan({startDate:dragging.origStart,endDate:dragging.origEnd});
          const newEnd=addCalendarDays(newStart,span-1);
          return{...t,startDate:newStart,endDate:newEnd,duration:taskWorkingDays(t,newStart,newEnd)};
        }
        if(dragging.dtype==="resize-start"){
          const newStart=addCalendarDays(dragging.origStart,dd);
          if(newStart<=dragging.origEnd)
            return{...t,startDate:newStart,duration:taskWorkingDays(t,newStart,dragging.origEnd)};
          return t;
        }
        if(dragging.dtype==="resize-end"){
          const newEnd=addCalendarDays(dragging.origEnd,dd);
          if(newEnd>=dragging.origStart)
            return{...t,endDate:newEnd,duration:taskWorkingDays(t,dragging.origStart,newEnd)};
          return t;
        }
        return t;
      });
      onUpdateProject({...project,tasks:normalizeTaskTree(updated)});
    };
    const onUp=()=>setDragging(null);

    window.addEventListener("mousemove",onMove);
    window.addEventListener("mouseup",onUp);
    window.addEventListener("touchmove",onMove,{passive:false});
    window.addEventListener("touchend",onUp);
    window.addEventListener("touchcancel",onUp);
    return()=>{
      window.removeEventListener("mousemove",onMove);
      window.removeEventListener("mouseup",onUp);
      window.removeEventListener("touchmove",onMove);
      window.removeEventListener("touchend",onUp);
      window.removeEventListener("touchcancel",onUp);
    };
  },[dragging,project,onUpdateProject,zoom]);

  const toggleCollapse=(id)=>setCollapsed(prev=>{
    const next=new Set(prev);
    next.has(id)?next.delete(id):next.add(id);
    return next;
  });

  const saveTask=(form,parentId,m)=>{
    let tasks;
    if(m?.mode==="edit") tasks=updateById(project.tasks,form.id,()=>({...form}));
    else if(m?.mode==="newChild"&&parentId) tasks=addChild(project.tasks,parentId,{...form,id:"t"+uid()});
    else tasks=[...project.tasks,{...form,id:"t"+uid()}];
    onUpdateProject({...project,tasks:normalizeTaskTree(tasks)});
  };
  const deleteTask=(id)=>onUpdateProject({...project,tasks:normalizeTaskTree(deleteById(project.tasks,id))});
  const allGroups=project.groups?.length?project.groups:[...new Set(project.tasks.map(t=>t.group).filter(Boolean)),"General"].filter(Boolean);
  const taskTypes=project.taskTypes||TASK_TYPES;

  const today=getToday();
  const rowH=(row)=>row.type==="group"?32:row.depth>0?34:ROW_H;
  const totalH=flatRows.reduce((s,r)=>s+rowH(r),0);
  const zc=ZOOM_CONFIG[zoom]||ZOOM_CONFIG.Week;
  const {blockW:baseBlockW,totalBlocks,unit}=zc;
  const daysPerBlock=unit==="day"?1:unit==="week"?7:unit==="month"?365/12:30;

  // Day view: starts at the Monday of the month containing the first task
  const dayViewStartDay=useMemo(()=>{
    const all=collectAll(project.tasks);
    if(!all.length)return 0;
    const first=Math.min(...all.map(t=>taskStartDay(t)));
    return firstDayOfMonth(first);
  },[project.tasks]);

  // Week view: starts at the Monday of the week containing the first task
  const weekViewStartDay=useMemo(()=>{
    const all=collectAll(project.tasks);
    if(!all.length)return WEEK_START_OFFSET;
    const first=Math.min(...all.map(t=>taskStartDay(t)));
    // Find the Monday of the week containing 'first'
    const d=new Date(BASE_DATE); d.setDate(d.getDate()+first);
    const dow=d.getDay(); // 0=Sun,1=Mon...6=Sat
    const daysToMon=dow===0?-6:1-dow;
    return first+daysToMon;
  },[project.tasks]);

  const blockW=unit==="day"?baseBlockW:(timelineContainerW!=null?Math.max(baseBlockW,Math.floor(timelineContainerW/totalBlocks)):baseBlockW);
  // Expand timeline width to fit all task bars — tasks with end dates beyond totalBlocks still show
  const allTasksForWidth=useMemo(()=>collectAll(project.tasks),[project.tasks]);
  const timelineW=useMemo(()=>{
    const base=totalBlocks*blockW;
    if(!allTasksForWidth.length)return base;
    const maxRight=allTasksForWidth.reduce((max,t)=>{
      if(!t.endDate)return max;
      let right=0;
      if(unit==="day"){
        const end=taskEndDay(t);
        right=(end-dayViewStartDay+1)*blockW;
      } else if(unit==="week"){
        right=((taskEndDay(t)-weekViewStartDay)/daysPerBlock+1)*blockW;
      } else {
        right=monthViewBarWidth(taskStartDay(t),taskEndDay(t),blockW)+(taskStartDay(t)/daysPerBlock)*blockW;
      }
      return Math.max(max,right);
    },base);
    return Math.max(base,maxRight+blockW*2);
  },[allTasksForWidth,totalBlocks,blockW,unit,dayViewStartDay,weekViewStartDay,daysPerBlock]);

  const barLeft=(t)=>{
    if(unit==="day"){const start=taskStartDay(t);return Math.max(0,(start-dayViewStartDay)*blockW);}
    if(unit==="week")return Math.max(0,((taskStartDay(t)-weekViewStartDay)/daysPerBlock)*blockW);
    return (taskStartDay(t)/daysPerBlock)*blockW;
  };
  const barWidth=(t)=>{
    if(unit==="day"){const start=taskStartDay(t),end=taskEndDay(t);const visStart=Math.max(start,dayViewStartDay),visEnd=Math.min(end,dayViewStartDay+totalBlocks-1);return Math.max(1,visEnd-visStart+1)*blockW;}
    if(unit==="month")return Math.max(monthViewBarWidth(taskStartDay(t),taskEndDay(t),blockW),4);
    return Math.max(Math.ceil((taskCalendarSpan(t)/daysPerBlock)*blockW),4);
  };
  const todayLineLeft=unit==="day"
    ?(today>=dayViewStartDay&&today<dayViewStartDay+totalBlocks?(today-dayViewStartDay)*blockW:-999)
    :unit==="week"
      ?((today-weekViewStartDay)/daysPerBlock)*blockW
    :unit==="month"
      ?(()=>{const d=dateAt(today);const mi=(d.getFullYear()-BASE_DATE.getFullYear())*12+(d.getMonth()-BASE_DATE.getMonth());if(mi<0||mi>=totalBlocks)return-999;const daysInMonth=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();return(mi+(d.getDate()-1)/daysInMonth)*blockW;})()
    :(today/daysPerBlock)*blockW;

  const {isMobile,isTablet}=useBreakpoint();
  const isSmall=isMobile||isTablet;
  const [toolbarOpen,setToolbarOpen]=useState(false); // mobile overflow menu

  return(
    <div style={{display:"flex",flexDirection:"column",height:"100%",overflow:"hidden"}}>

      {/* ── Toolbar ── */}
      <div style={{padding:"8px 14px",borderBottom:`1px solid ${th.border}`,display:"flex",alignItems:"center",gap:8,flexShrink:0,background:th.cardBg,position:"relative",zIndex:20}}>

        {/* Search — left-aligned. Hidden in Split view */}
        {searchProp===undefined&&(
          <>
            <div style={{position:"relative",flexShrink:0,width:220}}>
              <span style={{position:"absolute",left:9,top:"50%",transform:"translateY(-50%)",color:th.textFaint,pointerEvents:"none",display:"flex"}}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              </span>
              <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search tasks…"
                style={{...mkIS(th),paddingLeft:28,height:30,fontSize:12,width:"100%",borderRadius:20,boxSizing:"border-box"}}/>
              {search&&<button onClick={()=>setSearch("")} style={{position:"absolute",right:8,top:"50%",transform:"translateY(-50%)",background:"none",border:"none",color:th.textMuted,cursor:"pointer",fontSize:13,lineHeight:1,padding:0}}>×</button>}
            </div>
            {/* | after search */}
            {!isMobile&&<div style={{width:1,height:18,background:th.border,flexShrink:0}}/>}
          </>
        )}

        {/* Assignee + Zoom — desktop only */}
        {!isMobile&&(
          <>
            {/* | before Assignee in Split view (no search bar) */}
            {searchProp!==undefined&&<div style={{width:1,height:18,background:th.border,flexShrink:0}}/>}
            <AssigneeFilterButton members={members} filterAssignee={filterAssignee} setFilterAssignee={setFilterAssignee} th={th}/>
            <div style={{width:1,height:18,background:th.border,flexShrink:0}}/>
            {!compact&&(
              <div style={{display:"flex",gap:2,background:th.inputBg,borderRadius:20,padding:"3px",border:`1px solid ${th.border}`,flexShrink:0}}>
                {["Day","Week","Month"].map(z=>(
                  <button key={z} onClick={()=>setZoom(z)}
                    style={{padding:"0 10px",height:24,borderRadius:16,border:"none",
                      background:zoom===z?(th.night?th.accent+"40":"#fff"):"transparent",
                      color:zoom===z?th.accent:th.textMuted,
                      cursor:"pointer",fontSize:11,fontWeight:zoom===z?600:400,
                      whiteSpace:"nowrap",
                      boxShadow:zoom===z&&!th.night?"0 1px 4px rgba(0,0,0,.1)":"none",
                      transition:"all .12s"}}>
                    {z}
                  </button>
                ))}
              </div>
            )}
            {!compact&&(
              <button onClick={()=>setShowDeps(v=>!v)}
                title={showDeps?"Hide dependency arrows":"Show dependency arrows"}
                style={{
                  display:"flex",alignItems:"center",gap:5,
                  padding:"0 10px",height:30,borderRadius:8,flexShrink:0,
                  border:`1px solid ${showDeps?th.accent:th.border}`,
                  background:showDeps?th.accent+"12":"none",
                  color:showDeps?th.accent:th.textMuted,
                  cursor:"pointer",fontSize:11,fontWeight:showDeps?600:400,
                  transition:"all .12s",
                }}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="5" y1="12" x2="19" y2="12"/>
                  <polyline points="12 5 19 12 12 19"/>
                </svg>
                Deps
              </button>
            )}
            {!compact&&(
              <button
                title="Scroll to today"
                onClick={()=>{
                  const el=scrollRef.current;
                  if(!el)return;
                  const center=todayLineLeft-(el.clientWidth/2);
                  el.scrollTo({left:Math.max(0,center),behavior:"smooth"});
                }}
                style={{
                  display:"flex",alignItems:"center",gap:5,
                  padding:"0 10px",height:30,borderRadius:8,flexShrink:0,
                  border:`1px solid ${th.border}`,
                  background:"none",
                  color:th.textMuted,
                  cursor:"pointer",fontSize:11,fontWeight:500,
                  transition:"all .12s",
                }}
                className="btn-ghost">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
                </svg>
                Today
              </button>
            )}
          </>
        )}

        {/* Spacer */}
        <div style={{flex:1}}/>

        {/* | before Expand All — right-aligned, desktop only */}
        {!isMobile&&(()=>{
          const parentIds=collectAll(project.tasks).filter(t=>(t.children||[]).length>0).map(t=>t.id);
          const allExpanded=parentIds.length>0&&parentIds.every(id=>!collapsed.has(id));
          const allCollapsed2=parentIds.length===0||parentIds.every(id=>collapsed.has(id));
          return(<>
            <div style={{width:1,height:18,background:th.border,flexShrink:0}}/>
            <div style={{display:"flex",gap:4,flexShrink:0}}>
              <button onClick={()=>setCollapsed(new Set())}
                style={{padding:"0 10px",height:28,borderRadius:7,
                  border:`1px solid ${allExpanded?th.accent:th.border}`,
                  background:allExpanded?th.accent+"15":"none",
                  color:allExpanded?th.accent:th.textMuted,
                  cursor:"pointer",fontSize:11,fontWeight:allExpanded?600:400,
                  whiteSpace:"nowrap",transition:"all .15s"}}>
                Expand All
              </button>
              <button onClick={()=>{const ids=new Set();collectAll(project.tasks).forEach(t=>{if((t.children||[]).length>0)ids.add(t.id);});setCollapsed(ids);}}
                style={{padding:"0 10px",height:28,borderRadius:7,
                  border:`1px solid ${allCollapsed2?th.accent:th.border}`,
                  background:allCollapsed2?th.accent+"15":"none",
                  color:allCollapsed2?th.accent:th.textMuted,
                  cursor:"pointer",fontSize:11,fontWeight:allCollapsed2?600:400,
                  whiteSpace:"nowrap",transition:"all .15s"}}>
                Collapse All
              </button>
            </div>
          </>);
        })()}

        {/* Mobile overflow ⋯ */}
        {isMobile&&(
          <div style={{position:"relative",marginLeft:"auto"}}>
            <button onClick={()=>setToolbarOpen(v=>!v)}
              style={{width:28,height:28,borderRadius:7,
                border:`1px solid ${toolbarOpen?th.accent:th.border}`,
                background:toolbarOpen?th.accent+"12":"none",
                color:toolbarOpen?th.accent:th.textMuted,
                cursor:"pointer",fontSize:16,display:"flex",alignItems:"center",justifyContent:"center",
                transition:"all .15s"}}>⋯</button>
            {toolbarOpen&&(
              <div style={{position:"absolute",right:0,top:"calc(100% + 5px)",zIndex:500,
                background:th.cardBg,border:`1px solid ${th.border}`,
                borderRadius:10,boxShadow:"0 4px 20px rgba(0,0,0,.1)",
                padding:4,minWidth:160,animation:"fadeIn .1s ease"}}
                onClick={()=>setToolbarOpen(false)}>
                <div style={{padding:"4px 10px 3px",fontSize:9,fontWeight:700,color:th.textFaint,textTransform:"uppercase",letterSpacing:.6}}>Zoom</div>
                {["Day","Week","Month"].map(z=>(
                  <button key={z} onClick={()=>setZoom(z)}
                    style={{width:"100%",padding:"7px 10px",border:"none",
                      background:zoom===z?th.accent+"15":"none",
                      color:zoom===z?th.accent:th.textPrimary,
                      cursor:"pointer",fontSize:12,textAlign:"left",borderRadius:7,fontWeight:zoom===z?600:400}}>
                    {z}
                  </button>
                ))}
                <div style={{height:1,background:th.border,margin:"4px 8px"}}/>
                <button onClick={()=>setCollapsed(new Set())} style={{width:"100%",padding:"7px 10px",border:"none",background:"none",color:th.textPrimary,cursor:"pointer",fontSize:12,textAlign:"left",borderRadius:7}} className="row-hover">Expand All</button>
                <button onClick={()=>{const ids=new Set();collectAll(project.tasks).forEach(t=>{if((t.children||[]).length>0)ids.add(t.id);});setCollapsed(ids);}} style={{width:"100%",padding:"7px 10px",border:"none",background:"none",color:th.textPrimary,cursor:"pointer",fontSize:12,textAlign:"left",borderRadius:7}} className="row-hover">Collapse All</button>
                {(onManageGroups||onManageTypes)&&<div style={{height:1,background:th.border,margin:"4px 8px"}}/>}
                {onManageGroups&&<button onClick={onManageGroups} style={{width:"100%",padding:"7px 10px",border:"none",background:"none",color:th.textPrimary,cursor:"pointer",fontSize:12,textAlign:"left",borderRadius:7}} className="row-hover">Manage Groups</button>}
                {onManageTypes&&<button onClick={onManageTypes} style={{width:"100%",padding:"7px 10px",border:"none",background:"none",color:th.textPrimary,cursor:"pointer",fontSize:12,textAlign:"left",borderRadius:7}} className="row-hover">Manage Types</button>}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Main body: label col (optional) + timeline col ── */}
      <div style={{flex:1,display:"flex",overflow:"hidden"}}>

        {/* ── LEFT: frozen label column (hidden in split view) ── */}
        {!hideLabelColumn&&(
        <div style={{width:LABEL_W,flexShrink:0,display:"flex",flexDirection:"column",borderRight:`1px solid ${th.border}`,background:th.cardBg,borderRadius:"0 0 0 14px",overflow:"hidden"}}>
          <div style={{height:HEADER_H,flexShrink:0,borderBottom:`1px solid ${th.border}`,background:th.cardBg,display:"flex",alignItems:"center",padding:"0 10px"}}>
            <span style={{color:th.textFaint,fontSize:10,fontWeight:700,textTransform:"uppercase",letterSpacing:.8}}>Task Name</span>
          </div>
          <div ref={labelRef} style={{flex:1,overflowY:"scroll",overflowX:"hidden"}}
            onScroll={syncScroll(labelRef,scrollRef)}>
            <div style={{height:totalH}}>
              {flatRows.map((row,ri)=>{
                const rh=rowH(row);
                if(row.type==="group"){
                  return(
                    <div key={row.key}
                      style={{height:rh,display:"flex",alignItems:"center",padding:"0 10px",gap:6,
                        background:th.cardBg,borderBottom:`1px solid ${th.border}33`,cursor:"pointer",userSelect:"none"}}
                      onClick={()=>setGrpCollapsed(c=>({...c,[row.key]:!c[row.key]}))}>
                      <span style={{color:th.textFaint,fontSize:8}}>{grpCollapsed[row.key]?"▶":"▼"}</span>
                      <span style={{color:th.textSub,fontSize:10,fontWeight:700,textTransform:"uppercase",letterSpacing:.8,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{row.label}</span>
                    </div>
                  );
                }
                const t=row.task, depth=row.depth||0;
                const meta=(typeMeta||TYPE_META)[t.type]||(typeMeta||TYPE_META).Task||TYPE_META.Task;
                const hasKids=(t.children||[]).length>0;
                const isCollapsed=collapsed.has(t.id);
                const m=memberMap[t.assigneeId];
                return(
                  <div key={t.id+"_lbl"} className="row-hover"
                    style={{height:rh,display:"flex",alignItems:"center",
                      paddingLeft:10+depth*14,paddingRight:6,gap:5,
                      borderBottom:`1px solid ${th.border}18`,
                      background:depth===0?th.rowBg0:depth===1?th.rowBg1:th.rowBg2}}>
                    <span style={{width:12,flexShrink:0,cursor:hasKids?"pointer":"default",color:meta.color,fontSize:9,userSelect:"none"}}
                      onClick={()=>hasKids&&toggleCollapse(t.id)}>
                      {hasKids?(isCollapsed?"▸":"▾"):""}
                    </span>
                    <span style={{fontSize:10,flexShrink:0}}>{meta.icon}</span>
                    <span style={{flex:1,fontSize:11,color:depth===0?th.textPrimary:th.textSub,fontWeight:depth===0?600:400,
                      overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",cursor:"pointer"}}
                      onClick={()=>setModal({mode:"edit",task:t})}>
                      {t.name}
                    </span>
                    {m&&<Avatar name={m.avatar} color={m.color} size={16}/>}
                    <button title="Add child" onClick={()=>setModal({mode:"newChild",parentId:t.id,parentType:t.type})}
                      className="btn-ghost"
                      style={{background:"none",border:"none",color:th.textFaint,cursor:"pointer",fontSize:11,padding:"1px 2px",borderRadius:3,lineHeight:1,flexShrink:0}}>+</button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        )}

        {/* ── RIGHT: scrollable timeline (header frozen outside scroll, body scrolls) ── */}
        <div style={{flex:1,minWidth:0,display:"flex",flexDirection:"column",overflow:"hidden"}}>
          {/* ── Frozen date header — outside the scroll container so it never moves ── */}
          <div style={{height:HEADER_H,flexShrink:0,borderBottom:`1px solid ${th.border}`,background:th.night?"#0f1117":th.cardBg,display:"flex",alignItems:"center",overflow:"hidden",position:"relative"}}>
            <div data-header-inner="1" ref={headerMirrorRef} style={{display:"flex",alignItems:"center",height:"100%",width:"100%",overflowX:"hidden",position:"relative"}}>
              <div style={{display:"flex",alignItems:"center",height:"100%",minWidth:timelineW,flexShrink:0}}>
                {unit==="day"&&(()=>{
                  // Build month spans for the top row
                  const monthSpans=[];
                  let curMonth=-1,curSpanStart=0,curCount=0;
                  for(let i=0;i<totalBlocks;i++){
                    const d=dateAt(dayViewStartDay+i);
                    const m=d.getMonth()*100+d.getFullYear();
                    if(m!==curMonth){
                      if(curCount>0)monthSpans.push({month:dateAt(dayViewStartDay+curSpanStart),count:curCount,start:curSpanStart});
                      curMonth=m;curSpanStart=i;curCount=1;
                    } else curCount++;
                  }
                  if(curCount>0)monthSpans.push({month:dateAt(dayViewStartDay+curSpanStart),count:curCount,start:curSpanStart});

                  return(
                    <div style={{display:"flex",flexDirection:"column",height:"100%",minWidth:timelineW,flexShrink:0}}>
                      {/* Month row */}
                      <div style={{height:22,display:"flex",flexShrink:0,borderBottom:`1px solid ${th.border}55`,
                        background:th.night?"rgba(255,255,255,0.03)":"rgba(0,0,0,0.025)"}}>
                        {monthSpans.map((ms,mi)=>(
                          <div key={mi} style={{width:ms.count*blockW,flexShrink:0,
                            borderRight:`1px solid ${th.border}66`,
                            display:"flex",alignItems:"center",paddingLeft:8,overflow:"hidden"}}>
                            <span style={{fontSize:10,fontWeight:700,color:th.textPrimary,textTransform:"uppercase",
                              letterSpacing:.6,whiteSpace:"nowrap"}}>
                              {MONTHS[ms.month.getMonth()]} {ms.month.getFullYear()}
                            </span>
                          </div>
                        ))}
                      </div>
                      {/* Day row */}
                      <div style={{flex:1,display:"flex"}}>
                        {Array.from({length:totalBlocks},(_,i)=>{
                          const d=dateAt(dayViewStartDay+i);
                          const isToday=(dayViewStartDay+i)===today;
                          const isWeekend=d.getDay()===0||d.getDay()===6;
                          return(
                            <div key={i} style={{width:blockW,flexShrink:0,height:"100%",position:"relative",
                              borderRight:`1px solid ${th.border}44`,
                              background:isToday?th.accent+"18":isWeekend?(th.night?"rgba(255,255,255,0.03)":"rgba(0,0,0,0.025)"):"transparent",
                              display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:1}}>
                              <span style={{fontSize:9,fontWeight:600,color:isToday?th.accent:(th.night?"rgba(255,255,255,0.3)":"rgba(0,0,0,0.3)"),textTransform:"uppercase",letterSpacing:.4}}>{["Su","Mo","Tu","We","Th","Fr","Sa"][d.getDay()]}</span>
                              <span style={{fontSize:10,fontWeight:isToday?700:500,color:isToday?"#fff":th.textMuted,
                                ...(isToday?{background:th.accent,borderRadius:12,padding:"0 5px",lineHeight:"16px"}:{})}}>{d.getDate()}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}
                {unit==="week"&&Array.from({length:totalBlocks},(_,i)=>{
                  const startDay=weekViewStartDay+i*7;
                  const d=dateAt(startDay);
                  const isToday=today>=startDay&&today<startDay+7;
                  return(
                    <div key={i} style={{width:blockW,flexShrink:0,height:"100%",position:"relative",
                      borderRight:`1px solid ${th.border}44`,
                      background:isToday?th.accent+"15":"transparent",
                      display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:1}}>
                      <span style={{fontSize:9,fontWeight:600,color:isToday?th.accent:(th.night?"rgba(255,255,255,0.35)":"rgba(0,0,0,0.35)"),textTransform:"uppercase",letterSpacing:.5}}>W{String(i+1).padStart(2,"0")}</span>
                      <span style={{fontSize:10,fontWeight:isToday?700:400,color:isToday?th.accent:th.textMuted}}>{MONTHS[d.getMonth()]} {d.getDate()}</span>
                    </div>
                  );
                })}
                {unit==="month"&&Array.from({length:totalBlocks},(_,i)=>{
                  const d=new Date(BASE_DATE.getFullYear(),BASE_DATE.getMonth()+i,1);
                  const monthStartDay=daysFromBase(d);
                  const monthEndDay=daysFromBase(new Date(BASE_DATE.getFullYear(),BASE_DATE.getMonth()+i+1,0));
                  const isToday=today>=monthStartDay&&today<=monthEndDay;
                  return(
                    <div key={i} style={{width:blockW,flexShrink:0,height:"100%",position:"relative",
                      borderRight:`1px solid ${th.border}44`,
                      background:isToday?th.accent+"15":"transparent",
                      display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:1}}>
                      <span style={{fontSize:9,fontWeight:600,color:isToday?th.accent:(th.night?"rgba(255,255,255,0.35)":"rgba(0,0,0,0.35)"),textTransform:"uppercase",letterSpacing:.5}}>{d.getFullYear()}</span>
                      <span style={{fontSize:11,fontWeight:isToday?700:500,color:isToday?th.accent:th.textMuted}}>{MONTHS[d.getMonth()]}</span>
                    </div>
                  );
                })}
                {todayLineLeft>=0&&<div style={{position:"absolute",left:todayLineLeft,top:0,width:2,height:"100%",background:th.accent+"66",zIndex:3,pointerEvents:"none"}}/>}
              </div>
            </div>
          </div>

          {/* ── Scrollable body ── */}
          <div ref={scrollRef} style={{flex:1,overflowX:"scroll",overflowY:"auto",minHeight:0,WebkitOverflowScrolling:"touch",maxHeight:"100%"}}
            onScroll={e=>{
              if(headerMirrorRef.current)headerMirrorRef.current.scrollLeft=e.currentTarget.scrollLeft;
              if(hideLabelColumn)syncScroll(scrollRef,taskPanelScrollRef)(e);
              else syncScroll(scrollRef,labelRef)(e);
              onTimelineScroll&&onTimelineScroll(e);
              sessionStorage.setItem(scrollKey,JSON.stringify({left:e.currentTarget.scrollLeft,top:e.currentTarget.scrollTop}));
            }}>
            <div style={{width:timelineW,overflow:"hidden",background:th.cardBg}}>
              <div style={{width:timelineW,height:totalH,position:"relative",background:th.rowBg0,touchAction:dragging?"none":"auto"}}>

                {/* Weekend column shading (Day view only) */}
                {unit==="day"&&Array.from({length:totalBlocks},(_,i)=>{
                  const d=dateAt(dayViewStartDay+i);
                  const isWeekend=d.getDay()===0||d.getDay()===6;
                  if(!isWeekend)return null;
                  return <div key={"wk"+i} style={{position:"absolute",left:i*blockW,top:0,width:blockW,height:"100%",
                    background:th.night?"rgba(255,255,255,0.025)":"rgba(0,0,0,0.025)",pointerEvents:"none",zIndex:1}}/>;
                })}

                {/* Holiday column shading (Day view only) — only from saved project.holidays.dates */}
                {unit==="day"&&(()=>{
                  const currentYear=new Date().getFullYear();
                  const savedHols=(project.holidays?.dates||[]).filter(h=>parseInt(h.date.slice(0,4))>=currentYear);
                  if(!savedHols.length)return null;
                  const holMap={};savedHols.forEach(h=>{holMap[h.date]={name:h.name,region:h.region||"Custom"};});
                  return Array.from({length:totalBlocks},(_,i)=>{
                    const d=dateAt(dayViewStartDay+i);
                    const iso=toISO(d);
                    const hol=holMap[iso];
                    if(!hol)return null;
                    const rc=REGION_COLORS[hol.region]||REGION_COLORS.Custom;
                    return(
                      <div key={"hol"+i} title={`[${hol.region}] ${hol.name}`}
                        style={{position:"absolute",left:i*blockW,top:0,width:blockW,height:"100%",
                          background:`${rc}18`,
                          borderLeft:`2px solid ${rc}44`,
                          pointerEvents:"none",zIndex:1}}>
                        <div style={{position:"absolute",top:2,left:3,fontSize:7,color:rc,fontWeight:700,
                          writingMode:"vertical-rl",transform:"rotate(180deg)",maxHeight:60,overflow:"hidden",
                          opacity:.85,letterSpacing:.3}}>
                          {hol.name.length>12?hol.name.slice(0,10)+"…":hol.name}
                        </div>
                      </div>
                    );
                  });
                })()}

                {/* Member leave row shading */}
                {(()=>{
                  const memberMap2={};members.forEach(m=>memberMap2[m.id]=m);
                  let yOff=0;
                  return flatRows.map((row,ri)=>{
                    const rh=rowH(row);
                    const y=yOff; yOff+=rh;
                    if(row.type!=="task"||!row.task||!row.task.assigneeId)return null;
                    const m=memberMap2[row.task.assigneeId];
                    if(!m||!(m.leaves||[]).length)return null;
                    const leaveRanges=m.leaves.map(lv=>({start:lv.startDate,end:lv.endDate,type:lv.type}));
                    const bars=[];
                    if(unit==="day"){
                      const viewStart=dayViewStartDay;
                      const viewEnd=dayViewStartDay+totalBlocks-1;
                      leaveRanges.forEach(({start,end,type})=>{
                        const absLs=daysFromBase(parseDate(start));
                        const absLe=daysFromBase(parseDate(end));
                        // Skip if leave doesn't overlap visible range at all
                        if(absLe<viewStart||absLs>viewEnd)return;
                        // Clamp to visible range
                        const visStart=Math.max(absLs,viewStart)-viewStart;
                        const visEnd=Math.min(absLe,viewEnd)-viewStart;
                        if(visStart>visEnd)return;
                        const lc=LEAVE_COLORS[type]||"#3b82f6";
                        bars.push(
                          <div key={type+start} title={`${m.name} - ${type} Leave`}
                            style={{position:"absolute",left:visStart*blockW,top:rh*0.25,
                              width:(visEnd-visStart+1)*blockW,height:rh*0.5,
                              background:lc+"22",border:`1px solid ${lc}44`,
                              borderRadius:4,pointerEvents:"none",zIndex:4}}/>
                        );
                      });
                    }
                    if(!bars.length)return null;
                    return(
                      <div key={"lv"+ri} style={{position:"absolute",top:y,left:0,right:0,height:rh,
                        pointerEvents:"none",overflow:"hidden"}}>
                        {bars}
                      </div>
                    );
                  });
                })()}

                {/* Today column highlight */}
                {todayLineLeft>=0&&<div style={{position:"absolute",left:Math.max(0,todayLineLeft),top:0,
                  width:blockW,height:"100%",
                  background:th.accent+(th.night?"0f":"0a"),pointerEvents:"none",zIndex:1}}/>}

                {/* Vertical grid lines */}
                {Array.from({length:totalBlocks+1},(_,i)=>(
                  <div key={"v"+i} style={{position:"absolute",left:i*blockW,top:0,width:1,height:"100%",
                    background:th.night
                      ?(i===totalBlocks?th.border:"rgba(255,255,255,0.04)")
                      :(i===totalBlocks?th.border:"rgba(0,0,0,0.04)"),
                    pointerEvents:"none",zIndex:2}}/>
                ))}

                {/* Horizontal row lines */}
                {flatRows.reduce((acc,r,i)=>{const y=(i?acc[i-1]:0)+rowH(r);return[...acc,y];},[]).map((y,i)=>(
                  <div key={"h"+i} style={{position:"absolute",left:0,top:y,width:"100%",height:1,
                    background:th.night?"rgba(255,255,255,0.035)":"rgba(0,0,0,0.035)",
                    pointerEvents:"none",zIndex:2}}/>
                ))}

                {/* Today line — sharp with dot cap */}
                {todayLineLeft>=0&&(
                  <div style={{position:"absolute",left:todayLineLeft,top:0,width:2,height:"100%",
                    background:th.accent,zIndex:6,pointerEvents:"none",opacity:.9}}>
                    <div style={{position:"absolute",top:-1,left:-4,width:10,height:10,borderRadius:"50%",
                      background:th.accent,boxShadow:`0 0 6px ${th.accent}`}}/>
                    <div style={{position:"absolute",top:6,left:-14,background:th.accent,color:"#fff",
                      fontSize:7,padding:"1px 4px",borderRadius:3,fontWeight:700,whiteSpace:"nowrap",letterSpacing:.3}}>TODAY</div>
                  </div>
                )}

              {(()=>{
                let yOffset=0;
                return flatRows.map((row,ri)=>{
                  const rh=rowH(row);
                  const y=yOffset;
                  yOffset+=rh;

                  if(row.type==="group"){
                    return(
                      <div key={row.key} style={{position:"absolute",top:y,left:0,right:0,height:rh,
                        background:th.night?"rgba(255,255,255,0.03)":"rgba(0,0,0,0.03)",
                        borderBottom:`1px solid ${th.border}33`,zIndex:3,
                        display:"flex",alignItems:"center",paddingLeft:10,gap:6}}>
                        <div style={{flex:1,height:1,background:th.night?"rgba(255,255,255,0.08)":"rgba(0,0,0,0.08)"}}/>
                      </div>
                    );
                  }

                  const t=row.task, depth=row.depth||0;
                  const tData=(draftTask&&draftTask.id===t.id)?draftTask:t;
                  const meta=(typeMeta||TYPE_META)[tData.type]||(typeMeta||TYPE_META).Task||TYPE_META.Task;
                  const isMilestone=tData.type==="Milestone"||tData.milestone;
                  const barL=barLeft(tData);
                  const barW=isMilestone?0:Math.max(barWidth(tData),4);
                  const barH=depth===0?22:depth===1?18:14;
                  const progress=tData.progress||0;
                  const rowBg="transparent";

                  return(
                    <div key={t.id+"_row"}
                      style={{position:"absolute",top:y,left:0,right:0,height:rh,zIndex:3,
                        background:rowBg,
                        borderBottom:`1px solid ${th.border}18`}}>

                      {isMilestone?(
                        // ── Milestone diamond ──
                        <div className="task-bar"
                          style={{position:"absolute",left:barL-9,top:(rh-18)/2,
                            width:18,height:18,
                            background:meta.color,transform:"rotate(45deg)",
                            borderRadius:3,
                            cursor:dragging?.id===tData.id?"grabbing":"grab",
                            boxShadow:`0 0 0 2px ${th.cardBg}, 0 0 0 3px ${meta.color}88, 0 2px 8px ${meta.color}66`,
                            zIndex:4,userSelect:"none",touchAction:"none"}}
                          onMouseDown={e=>{e.stopPropagation();e.preventDefault();setDragging({id:tData.id,dtype:"move",startX:e.clientX,origStart:tData.startDate,origEnd:tData.endDate});}}
                          onTouchStart={e=>{e.stopPropagation();setDragging({id:tData.id,dtype:"move",startX:e.touches[0].clientX,origStart:tData.startDate,origEnd:tData.endDate});}}
                          onDoubleClick={()=>setModal({mode:"edit",task:tData})}/>
                      ):(
                        // ── Task bar ──
                        <div className="task-bar"
                          style={{
                            position:"absolute",left:barL,top:(rh-barH)/2,width:barW,height:barH,
                            borderRadius:barH/2,
                            cursor:dragging?.id===tData.id?"grabbing":"grab",
                            background:depth===0
                              ?`linear-gradient(135deg, ${meta.color}99 0%, ${meta.color}88 100%)`
                              :`linear-gradient(135deg, ${meta.color}66 0%, ${meta.color}55 100%)`,
                            boxShadow:depth===0
                              ?`0 2px 6px ${meta.color}33`
                              :"none",
                            display:"flex",alignItems:"center",overflow:"hidden",
                            userSelect:"none",zIndex:4,touchAction:"none",
                          }}
                          onMouseDown={e=>{e.stopPropagation();e.preventDefault();setDragging({id:tData.id,dtype:"move",startX:e.clientX,origStart:tData.startDate,origEnd:tData.endDate});}}
                          onTouchStart={e=>{e.stopPropagation();setDragging({id:tData.id,dtype:"move",startX:e.touches[0].clientX,origStart:tData.startDate,origEnd:tData.endDate});}}
                          onDoubleClick={()=>setModal({mode:"edit",task:tData})}>

                          {/* Left resize handle */}
                          <div style={{position:"absolute",left:0,top:0,width:isMobile?16:8,height:"100%",
                            cursor:"ew-resize",zIndex:5,flexShrink:0,touchAction:"none",
                            display:"flex",alignItems:"center",justifyContent:"center"}}
                            onMouseDown={e=>{e.stopPropagation();e.preventDefault();setDragging({id:tData.id,dtype:"resize-start",startX:e.clientX,origStart:tData.startDate,origEnd:tData.endDate});}}
                            onTouchStart={e=>{e.stopPropagation();setDragging({id:tData.id,dtype:"resize-start",startX:e.touches[0].clientX,origStart:tData.startDate,origEnd:tData.endDate});}}>
                            {!isMobile&&barW>20&&<div style={{width:2,height:barH*0.5,borderRadius:1,background:"rgba(255,255,255,0.5)"}}/>}
                          </div>

                          {/* Progress — solid fill for completed portion */}
                          <div style={{position:"absolute",left:0,top:0,height:"100%",
                            width:`${progress}%`,
                            background:depth===0
                              ?`linear-gradient(135deg, ${meta.color} 0%, ${meta.color}dd 100%)`
                              :`linear-gradient(135deg, ${meta.color}cc 0%, ${meta.color}aa 100%)`,
                            borderRadius:`${barH/2}px ${progress===100?barH/2:0}px ${progress===100?barH/2:0}px ${barH/2}px`,
                            boxShadow:progress>0&&depth===0?`inset 0 1px 0 rgba(255,255,255,0.25)`:"none",
                            pointerEvents:"none",transition:"width .3s"}}/>

                          {/* Label */}
                          {barW>40&&(
                            <span style={{position:"relative",zIndex:1,
                              paddingLeft:12,paddingRight:8,
                              fontSize:depth===0?10:9,
                              fontWeight:depth===0?600:500,
                              color:"#fff",
                              textShadow:"0 1px 3px rgba(0,0,0,.4)",
                              letterSpacing:.2,
                              overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",
                              maxWidth:barW-20,pointerEvents:"none",userSelect:"none"}}>
                              {tData.name}
                            </span>
                          )}

                          {/* Right resize handle */}
                          <div style={{position:"absolute",right:0,top:0,width:isMobile?16:8,height:"100%",
                            cursor:"ew-resize",zIndex:5,touchAction:"none",
                            display:"flex",alignItems:"center",justifyContent:"center"}}
                            onMouseDown={e=>{e.stopPropagation();e.preventDefault();setDragging({id:tData.id,dtype:"resize-end",startX:e.clientX,origStart:tData.startDate,origEnd:tData.endDate});}}
                            onTouchStart={e=>{e.stopPropagation();setDragging({id:tData.id,dtype:"resize-end",startX:e.touches[0].clientX,origStart:tData.startDate,origEnd:tData.endDate});}}>
                            {!isMobile&&barW>20&&<div style={{width:2,height:barH*0.5,borderRadius:1,background:"rgba(255,255,255,0.5)"}}/>}
                          </div>

                        </div>
                      )}
                    </div>
                  );
                });
              })()}

              {/* ── Dependency arrows SVG overlay ── */}
              {showDeps&&(()=>{
                // Build position map: taskId -> {x0: left edge, x1: right edge, midY: vertical center}
                const posMap={};
                let yOff=0;
                flatRows.forEach(row=>{
                  const rh=rowH(row);
                  if(row.type==="task"&&row.task){
                    const t=row.task;
                    const tData=(draftTask&&draftTask.id===t.id)?draftTask:t;
                    const isMilestone=tData.type==="Milestone"||tData.milestone;
                    const depth=row.depth||0;
                    const barH=depth===0?22:depth===1?18:14;
                    const bL=barLeft(tData);
                    const bW=isMilestone?0:Math.max(barWidth(tData),4);
                    posMap[t.id]={
                      x0: bL+(isMilestone?barH/2:0),
                      x1: bL+(isMilestone?barH/2:bW),
                      midY: yOff+rh/2,
                    };
                  }
                  yOff+=rh;
                });

                // Collect dependency pairs where both tasks are visible
                const arrows=[];
                flatRows.forEach(row=>{
                  if(row.type!=="task"||!row.task)return;
                  const t=row.task;
                  const deps=t.dependencies||[];
                  deps.forEach(depId=>{
                    // depId = blocker (must finish first), t = blocked (starts after)
                    // Arrow: blocker right edge --> blocked left edge
                    const blocker=posMap[depId];
                    const blocked=posMap[t.id];
                    if(!blocker||!blocked)return;
                    arrows.push({from:blocker,to:blocked,id:`${depId}->${t.id}`});
                  });
                });

                if(!arrows.length)return null;

                const arrowColor=th.night?"rgba(148,163,184,0.5)":"rgba(99,115,135,0.5)";
                const HEAD=7;

                return(
                  <svg style={{position:"absolute",top:0,left:0,
                    width:timelineW,height:totalH,
                    pointerEvents:"none",zIndex:5,overflow:"visible"}}
                    xmlns="http://www.w3.org/2000/svg">
                    <defs>
                      <marker id="gantt-arrow" markerWidth={HEAD} markerHeight={HEAD}
                        refX={HEAD-1} refY={HEAD/2} orient="auto">
                        <path d={`M0,0 L0,${HEAD} L${HEAD},${HEAD/2} z`} fill={arrowColor}/>
                      </marker>
                    </defs>
                    {arrows.map(({from,to,id})=>{
                      // Exit blocker's RIGHT edge, enter blocked task's LEFT edge
                      const x1=from.x1+4;
                      const y1=from.midY;
                      const x2=to.x0-4;
                      const y2=to.midY;
                      const dx=Math.max(24,Math.abs(x2-x1)*0.5);
                      const d=`M${x1},${y1} C${x1+dx},${y1} ${x2-dx},${y2} ${x2},${y2}`;
                      return(
                        <path key={id} d={d}
                          fill="none"
                          stroke={arrowColor}
                          strokeWidth={1.5}
                          strokeDasharray="5 3"
                          markerEnd="url(#gantt-arrow)"
                          style={{transition:"d .2s"}}/>
                      );
                    })}
                  </svg>
                );
              })()}
            </div>
          </div>
        </div>
      </div>
      </div>

    </div>
  );
}

// ─── GANTT VIEW — standalone Gantt chart (bars only, no task list panel) ──────
function GanttView({project,members,onUpdateProject}){
  const [collapsed,setCollapsed]=useState(new Set());
  const [grpCollapsed,setGrpCollapsed]=useState({});
  const scrollSyncingRef=useRef(false);
  const ganttScrollRef=useRef(null);
  const scrollKey=`gantt-scroll-${project.id}`;

  // Save both axes to sessionStorage (same key as GanttPanel standalone)
  const onScrollSave=useCallback((e)=>{
    sessionStorage.setItem(scrollKey,JSON.stringify({
      left:e.currentTarget.scrollLeft,
      top:e.currentTarget.scrollTop,
    }));
  },[scrollKey]);

  // Restore on mount
  useEffect(()=>{
    const el=ganttScrollRef.current;
    if(!el)return;
    const timer=setTimeout(()=>{
      if(!ganttScrollRef.current)return;
      const saved=sessionStorage.getItem(scrollKey);
      if(saved){
        try{const {left,top}=JSON.parse(saved);ganttScrollRef.current.scrollLeft=left||0;ganttScrollRef.current.scrollTop=top||0;}
        catch{ganttScrollRef.current.scrollLeft=parseInt(saved,10);}
      } else {
        ganttScrollRef.current.scrollLeft=0;
        ganttScrollRef.current.scrollTop=0;
      }
    },100);
    return()=>clearTimeout(timer);
  },[scrollKey]);

  return(
    <GanttPanel
      project={project} members={members} onUpdateProject={onUpdateProject}
      compact={false} hideLabelColumn={true}
      collapsed={collapsed} setCollapsed={setCollapsed}
      grpCollapsed={grpCollapsed} setGrpCollapsed={setGrpCollapsed}
      taskPanelVisible={false} onToggleTaskPanel={null}
      draftTask={null}
      taskPanelScrollRef={null}
      timelineScrollRef={ganttScrollRef}
      scrollSyncingRef={scrollSyncingRef}
      onTimelineScroll={onScrollSave}
    />
  );
}

// ─── SPLIT TASK PANEL — compact task list for split view ─────────────────────
// Uses same flat structure and row heights as GanttPanel for alignment.
function SplitTaskPanel({project,members,onUpdateProject,collapsed,setCollapsed,grpCollapsed,setGrpCollapsed,setModal,filterAssignee="All",search="",onSearchChange,taskPanelScrollRef,onScrollSync}){
  const th=useTheme();
  const tIS=mkIS(th);
  const memberMap=useMemo(()=>{const m={};members.forEach(x=>m[x.id]=x);return m;},[members]);
  const typeMeta=project.typeMeta||TYPE_META;

  const filterTreeByAssignee=(tasks)=>{
    return tasks.flatMap(t=>{
      const filteredChildren=filterTreeByAssignee(t.children||[]);
      const matches=t.assigneeId===filterAssignee;
      const hasMatchingDescendants=filteredChildren.length>0;
      if(matches||hasMatchingDescendants)return[{...t,children:filteredChildren}];
      return[];
    });
  };
  const filterTreeBySearch=(tasks,ql)=>{
    return tasks.flatMap(t=>{
      const filteredChildren=filterTreeBySearch(t.children||[],ql);
      const matches=t.name.toLowerCase().includes(ql);
      const hasMatchingDescendants=filteredChildren.length>0;
      if(matches||hasMatchingDescendants)return[{...t,children:filteredChildren}];
      return[];
    });
  };
  const filteredTasks=useMemo(()=>{
    let out=project.tasks;
    if(filterAssignee!=="All")out=filterTreeByAssignee(out);
    if(search)out=filterTreeBySearch(out,search.toLowerCase());
    return out;
  },[project.tasks,filterAssignee,search]);

  const grouped=useMemo(()=>{
    const m={};
    filteredTasks.forEach(t=>{const g=t.group||"General";if(!m[g])m[g]=[];m[g].push(t);});
    return m;
  },[filteredTasks]);
  // Use project.groups order so Manage Groups updates reflect
  const orderedGroups=useMemo(()=>{
    const keys=Object.keys(grouped);
    if(project.groups?.length) return [...project.groups,...keys.filter(g=>!project.groups.includes(g))];
    return keys.length?keys:["General"];
  },[project.groups,grouped]);

  const flatRows=useMemo(()=>{
    const rows=[];
    orderedGroups.forEach(g=>{
      const items=grouped[g]||[];
      rows.push({type:"group",key:g,label:g});
      if(grpCollapsed[g])return;
      const walk=(tasks,depth)=>{
        tasks.forEach(t=>{
          rows.push({type:"task",task:t,depth});
          if(!collapsed.has(t.id)&&(t.children||[]).length>0)walk(t.children,depth+1);
        });
      };
      walk(items,0);
    });
    return rows;
  },[orderedGroups,grouped,grpCollapsed,collapsed]);

  const rowH=(row)=>row.type==="group"?32:row.depth>0?34:ROW_H;
  const totalH=flatRows.reduce((s,r)=>s+rowH(r),0);
  const toggleCollapse=(id)=>setCollapsed(prev=>{const n=new Set(prev);n.has(id)?n.delete(id):n.add(id);return n;});

  return(
    <div style={{display:"flex",flexDirection:"column",height:"100%",overflow:"hidden"}}>
      <div style={{padding:"8px 14px",borderBottom:`1px solid ${th.border}`,display:"flex",alignItems:"center",gap:8,flexShrink:0,background:th.cardBg,position:"relative",zIndex:20}}>
        <div style={{position:"relative",flexShrink:0,width:220}}>
          <span style={{position:"absolute",left:9,top:"50%",transform:"translateY(-50%)",color:th.textFaint,pointerEvents:"none",display:"flex"}}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          </span>
          <input value={search} onChange={e=>onSearchChange?.(e.target.value)} placeholder="Search tasks…"
            style={{...tIS,paddingLeft:28,height:30,fontSize:12,width:"100%",borderRadius:20,boxSizing:"border-box"}}/>
          {search&&<button onClick={()=>onSearchChange?.("")} style={{position:"absolute",right:8,top:"50%",transform:"translateY(-50%)",background:"none",border:"none",color:th.textMuted,cursor:"pointer",fontSize:13,lineHeight:1,padding:0}}>×</button>}
        </div>
      </div>

      <div style={{display:"flex",alignItems:"center",padding:"0 6px 0 8px",height:HEADER_H,
        borderBottom:`1px solid ${th.border}`,
        background:th.night?"rgba(255,255,255,0.02)":th.panelBg||"rgba(0,0,0,0.02)",
        flexShrink:0,gap:4}}>
        <span style={{flex:1,color:th.textFaint,fontSize:9,fontWeight:700,textTransform:"uppercase",letterSpacing:.8}}>Name</span>
        <span style={{width:6,color:th.textFaint,fontSize:9,fontWeight:700,textTransform:"uppercase",letterSpacing:.5}} title="Status">S</span>
        <span style={{width:6,color:th.textFaint,fontSize:9,fontWeight:700,textTransform:"uppercase",letterSpacing:.5,marginLeft:2}} title="Priority">P</span>
        <span style={{width:16,color:th.textFaint,fontSize:9,fontWeight:700,textTransform:"uppercase",letterSpacing:.5,textAlign:"center"}}>Who</span>
        <span style={{width:16}}/>
      </div>

      <div ref={taskPanelScrollRef} style={{flex:1,overflowY:"auto",background:th.cardBg,position:"relative"}}
        onScroll={e=>onScrollSync?.(e.currentTarget.scrollTop)}>
        {flatRows.length===0?(
<EmptyState type="tasks" title="No tasks yet" subtitle="Add your first task" action={()=>setModal({mode:"new"})} actionLabel="+ New Task" compact/>
        ):(
        <div style={{height:totalH}}>
          {flatRows.map((row,ri)=>{
            const rh=rowH(row);
            if(row.type==="group"){
              return(
                <div key={row.key}
                  style={{height:rh,display:"flex",alignItems:"center",padding:"0 10px",gap:6,
                    background:th.night?"rgba(255,255,255,0.03)":"rgba(0,0,0,0.025)",
                    borderBottom:`1px solid ${th.border}22`,cursor:"pointer",userSelect:"none"}}
                  onClick={()=>setGrpCollapsed(c=>({...c,[row.key]:!c[row.key]}))}>
                  <span style={{color:th.textFaint,fontSize:8,transition:"transform .15s",display:"inline-block",
                    transform:grpCollapsed[row.key]?"rotate(-90deg)":"rotate(0deg)"}}>▼</span>
                  <span style={{color:th.textMuted,fontSize:11,fontWeight:700,textTransform:"uppercase",letterSpacing:.8,
                    overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",flex:1}}>{row.label}</span>
                </div>
              );
            }
            const t=row.task,depth=row.depth||0;
            const meta=(typeMeta||TYPE_META)[t.type]||(typeMeta||TYPE_META).Task||TYPE_META.Task;
            const hasKids=(t.children||[]).length>0;
            const isCollapsed=collapsed.has(t.id);
            const m=memberMap[t.assigneeId];
            const isDone=t.status==="Done";
            const prioColor={"Urgent":"#ef4444","High":"#f97316","Normal":"#3b82f6","Low":"#9ca3af"}[t.priority]||"#9ca3af";
            return(
              <div key={t.id} className="row-hover"
                style={{height:rh,display:"flex",alignItems:"center",
                  paddingLeft:8+depth*14,paddingRight:6,gap:4,
                  borderBottom:`1px solid ${th.border}22`,
                  background:"transparent",
                  cursor:"pointer"}}
                onClick={()=>setModal({mode:"edit",task:t})}>
                {/* Expand toggle */}
                <span style={{width:12,flexShrink:0,cursor:hasKids?"pointer":"default",
                  color:th.textFaint,fontSize:8,userSelect:"none",
                  transition:"transform .15s",display:"inline-block",
                  transform:hasKids&&!isCollapsed?"rotate(90deg)":"rotate(0deg)"}}
                  onClick={e=>{e.stopPropagation();hasKids&&toggleCollapse(t.id);}}>
                  {hasKids?"▶":""}
                </span>
                {/* Color bar */}
                <div style={{width:2,height:depth===0?20:16,borderRadius:1,background:meta.color,flexShrink:0,marginRight:4}}/>
                {/* Name + date range */}
                <div style={{flex:1,minWidth:0,display:"flex",flexDirection:"column",justifyContent:"center",gap:1}}>
                  <span style={{fontSize:depth===0?13:12,
                    color:isDone?th.textFaint:(depth===0?th.textPrimary:th.textSub),
                    fontWeight:depth===0?600:400,
                    overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",
                    textDecoration:isDone?"line-through":"none"}}>
                    {t.name}
                  </span>
                  {t.startDate&&t.endDate&&(
                    <span style={{fontSize:9,color:th.textFaint,whiteSpace:"nowrap",lineHeight:1}}>
                      {new Date(t.startDate).toLocaleDateString("en-GB",{day:"numeric",month:"short"})}
                      {" – "}
                      {new Date(t.endDate).toLocaleDateString("en-GB",{day:"numeric",month:"short"})}
                    </span>
                  )}
                </div>
                {/* Status dot */}
                <div style={{width:6,height:6,borderRadius:"50%",background:COLORS_S[t.status]||"#9ca3af",flexShrink:0}} title={t.status}/>
                {/* Priority dot */}
                <div style={{width:6,height:6,borderRadius:"50%",background:prioColor,flexShrink:0,marginLeft:2}} title={t.priority}/>
                {/* Avatar */}
                {m
                  ?<Avatar name={m.avatar} color={m.color} size={16}/>
                  :<span style={{width:16,height:16,borderRadius:"50%",border:`1px dashed ${th.textFaint}`,flexShrink:0,display:"inline-block"}}/>}
                {/* Add child */}
                <button title="Add child" onClick={e=>{e.stopPropagation();setModal({mode:"newChild",parentId:t.id,parentType:t.type});}}
                  className="btn-ghost" style={{background:"none",border:"none",color:th.textFaint,cursor:"pointer",
                    fontSize:12,padding:"1px 3px",borderRadius:3,lineHeight:1,flexShrink:0,
                    display:"flex",alignItems:"center",justifyContent:"center",width:16}}>+</button>
              </div>
            );
          })}
        </div>
        )}
      </div>
    </div>
  );
}

// ─── SPLIT VIEW — draggable divider, two clean panes ─────────────────────────
function SplitView({project,members,onUpdateProject}){
  const th=useTheme();
  const {isMobile,isTablet}=useBreakpoint();
  const isSmall=isMobile||isTablet;
  const [leftPct,setLeftPct]=useState(32);
  const [dragging,setDragging]=useState(false);
  const [taskPanelVisible,setTaskPanelVisible]=useState(true);
  const [filterAssignee,setFilterAssignee]=useState("All");
  const [search,setSearch]=useState("");
  const containerRef=useRef(null);
  const taskPanelScrollRef=useRef(null);
  const ganttScrollRef=useRef(null);
  const scrollSyncingRef=useRef(false);
  const splitScrollKey=`gantt-scroll-${project.id}`;

  // Restore scroll position shared with GanttView
  useEffect(()=>{
    const timer=setTimeout(()=>{
      const el=ganttScrollRef.current;
      if(!el)return;
      const saved=sessionStorage.getItem(splitScrollKey);
      if(saved){
        try{const {left,top}=JSON.parse(saved);el.scrollLeft=left||0;el.scrollTop=top||0;}
        catch{el.scrollLeft=parseInt(saved,10);}
      }
    },120);
    return()=>clearTimeout(timer);
  },[splitScrollKey]);
  const [collapsed,setCollapsed]=useState(new Set());
  const [grpCollapsed,setGrpCollapsed]=useState({});
  const [draftTask,setDraftTask]=useState(null);
  const pushModal=useProjectModal();

  const groups=project.groups||[...new Set(project.tasks.map(t=>t.group).filter(Boolean)),"General"];
  const taskTypes=project.taskTypes||TASK_TYPES;
  const typeMeta=project.typeMeta||TYPE_META;

  const saveTask=(form,parentId,m)=>{
    let tasks;
    if(m?.mode==="edit") tasks=updateById(project.tasks,form.id,()=>({...form}));
    else if(m?.mode==="newChild"&&parentId) tasks=addChild(project.tasks,parentId,{...form,id:"t"+uid()});
    else tasks=[...project.tasks,{...form,id:"t"+uid()}];
    const updGroups=form.group&&!groups.includes(form.group)?[...groups,form.group]:groups;
    onUpdateProject({...project,tasks:normalizeTaskTree(tasks),groups:updGroups});
  };
  const deleteTask=(id)=>onUpdateProject({...project,tasks:normalizeTaskTree(deleteById(project.tasks,id))});

  const setModal=(m)=>{
    if(m){
      pushModal&&pushModal({m,project,groups:groups.length?groups:["General"],taskTypes,typeMeta,members,
        onSave:(form)=>{saveTask(form,m.parentId,m);pushModal&&pushModal(null);setDraftTask(null);},
        onDelete:(id)=>{deleteTask(id);pushModal&&pushModal(null);setDraftTask(null);},
        onClose:()=>{pushModal&&pushModal(null);setDraftTask(null);}});
    } else {
      pushModal&&pushModal(null);
    }
  };

  const onDividerMouseDown=(e)=>{e.preventDefault();setDragging(true);};
  useEffect(()=>{
    if(!dragging)return;
    const onMove=(e)=>{
      if(!containerRef.current)return;
      const rect=containerRef.current.getBoundingClientRect();
      const pct=((e.clientX-rect.left)/rect.width)*100;
      setLeftPct(Math.min(65,Math.max(18,pct)));
    };
    const onUp=()=>setDragging(false);
    window.addEventListener("mousemove",onMove);
    window.addEventListener("mouseup",onUp);
    return()=>{window.removeEventListener("mousemove",onMove);window.removeEventListener("mouseup",onUp);};
  },[dragging]);

  // ── Mobile/tablet layout ──
  if(isSmall){
    return(
      <div style={{display:"flex",flexDirection:"column",height:"100%",overflow:"hidden"}}>
        <GanttPanel project={project} members={members} onUpdateProject={onUpdateProject} compact={false}
          hideLabelColumn={false} collapsed={collapsed} setCollapsed={setCollapsed}
          grpCollapsed={grpCollapsed} setGrpCollapsed={setGrpCollapsed}
          taskPanelVisible={false} onToggleTaskPanel={null}
          setModal={setModal} draftTask={draftTask}
          filterAssignee={filterAssignee} setFilterAssignee={setFilterAssignee}
          search={search} taskPanelScrollRef={null}
          timelineScrollRef={ganttScrollRef} scrollSyncingRef={scrollSyncingRef}/>
      </div>
    );
  }

  return(
    <div ref={containerRef} style={{display:"flex",height:"100%",minHeight:0,overflow:"hidden",WebkitOverflowScrolling:"touch",userSelect:dragging?"none":"auto"}}>
      {/* ── Left: task panel ── */}
      {taskPanelVisible&&(
      <>
      <div style={{width:`${leftPct}%`,minWidth:0,display:"flex",flexDirection:"column",overflow:"hidden",flexShrink:0,borderRadius:"0 0 0 14px"}}>
        <SplitTaskPanel project={project} members={members} onUpdateProject={onUpdateProject}
          collapsed={collapsed} setCollapsed={setCollapsed} grpCollapsed={grpCollapsed} setGrpCollapsed={setGrpCollapsed}
          setModal={setModal} filterAssignee={filterAssignee}
          search={search} onSearchChange={setSearch}
          taskPanelScrollRef={taskPanelScrollRef} onScrollSync={top=>{scrollSyncingRef.current=true;if(ganttScrollRef.current)ganttScrollRef.current.scrollTop=top;requestAnimationFrame(()=>{scrollSyncingRef.current=false;});}}/>
      </div>

      {/* ── Divider ── */}
      <div
        onMouseDown={onDividerMouseDown}
        style={{
          width:5,flexShrink:0,
          background:dragging?th.accent+"33":"transparent",
          cursor:"col-resize",
          position:"relative",
          transition:dragging?"none":"background .15s",
          zIndex:10,
          borderRadius:4,
          margin:"6px 0",
        }}
        onMouseEnter={e=>e.currentTarget.style.background=th.accent+"44"}
        onMouseLeave={e=>{if(!dragging)e.currentTarget.style.background="transparent";}}>
        {/* grip dots */}
        <div style={{position:"absolute",top:"50%",left:"50%",transform:"translate(-50%,-50%)",
          display:"flex",flexDirection:"column",gap:3,pointerEvents:"none"}}>
          {[0,1,2,3,4].map(i=>(
            <div key={i} style={{width:2,height:2,borderRadius:"50%",background:dragging?th.accent:(th.night?"#3a3a6a":"#c5c0d8")}}/>
          ))}
        </div>
      </div>
      </>
      )}

      {/* ── Right: Gantt ── */}
      <div style={{flex:1,minWidth:0,display:"flex",flexDirection:"column",overflow:"hidden"}}>
        <GanttPanel project={project} members={members} onUpdateProject={onUpdateProject} compact={false}
          hideLabelColumn={true} collapsed={collapsed} setCollapsed={setCollapsed} grpCollapsed={grpCollapsed} setGrpCollapsed={setGrpCollapsed}
          taskPanelVisible={taskPanelVisible} onToggleTaskPanel={()=>setTaskPanelVisible(v=>!v)}
          setModal={setModal} draftTask={draftTask}
          filterAssignee={filterAssignee} setFilterAssignee={setFilterAssignee}
          search={search} taskPanelScrollRef={taskPanelScrollRef} timelineScrollRef={ganttScrollRef} scrollSyncingRef={scrollSyncingRef}/>
      </div>
    </div>
  );
}

// ─── MEMBERS VIEW ─────────────────────────────────────────────────────────────
function MembersView({project,members,setMembers,onUpdateProject,csvHandlers}){
  const [editMember,setEditMember]=useState(undefined);
  const th=useTheme();
  const showToast=useToast();
  const {isMobile,isTablet}=useBreakpoint();
  const isSmall=isMobile||isTablet;
  const [sel,setSel]=useState(null);
  const [addingLeave,setAddingLeave]=useState(false);
  const [newLeave,setNewLeave]=useState({type:"Annual",startDate:toISO(new Date()),endDate:toISO(new Date()),note:""});
  const projectMembers=members.filter(m=>project.members.includes(m.id));
  const allItems=useMemo(()=>collectAll(project.tasks),[project.tasks]);
  const memberItems=sel?allItems.filter(x=>x.assigneeId===sel.id):[];

  // Reset leave form when selection changes
  useEffect(()=>{setAddingLeave(false);setNewLeave({type:"Annual",startDate:toISO(new Date()),endDate:toISO(new Date()),note:""});},[sel?.id]);

  const openMemberModal=(member)=>setEditMember(member??null);
  const ROLE_C={Admin:"#7c3aed",Member:"#2563eb",Viewer:"#64748b"};
  const ROLE_BG={Admin:"#7c3aed18",Member:"#2563eb15",Viewer:"#64748b12"};
  const typeMeta=project.typeMeta||TYPE_META;

  const done=memberItems.filter(t=>t.status==="Done").length;
  const active=memberItems.filter(t=>t.status==="In Progress").length;
  const blocked=memberItems.filter(t=>t.status==="Blocked").length;
  const completion=memberItems.length?Math.round((done/memberItems.length)*100):0;

  // ── Member list panel ──
  const [memberCsvOpen,setMemberCsvOpen]=useState(false);
  const memberCsvRef=useRef(null);
  useEffect(()=>{
    if(!memberCsvOpen)return;
    const h=(e)=>{if(memberCsvRef.current&&!memberCsvRef.current.contains(e.target))setMemberCsvOpen(false);};
    document.addEventListener("mousedown",h);return()=>document.removeEventListener("mousedown",h);
  },[memberCsvOpen]);

  const MemberList=(
    <div style={{display:"flex",flexDirection:"column",height:"100%",overflow:"hidden",borderRadius:isSmall?"0":"0 0 0 14px",background:th.cardBg}}>
      {/* Header */}
      <div style={{padding:"14px 16px 12px",borderBottom:`1px solid ${th.border}`,display:"flex",alignItems:"center",flexShrink:0,gap:8}}>
        <div style={{flex:1}}>
          <div style={{fontSize:14,fontWeight:700,color:th.textPrimary,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>Team</div>
          <div style={{fontSize:11,color:th.textMuted,marginTop:1}}>{projectMembers.length} member{projectMembers.length!==1?"s":""}</div>
        </div>
        {csvHandlers&&(
          <div ref={memberCsvRef} style={{position:"relative"}}>
            <button onClick={()=>setMemberCsvOpen(v=>!v)}
              title="Import / Export members"
              style={{display:"flex",alignItems:"center",gap:4,padding:"6px 10px",borderRadius:8,
                border:`1px solid ${memberCsvOpen?th.accent:th.border}`,
                background:memberCsvOpen?th.accent+"12":"none",
                color:memberCsvOpen?th.accent:th.textMuted,
                cursor:"pointer",fontSize:11,fontWeight:500,transition:"all .15s"}}>
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
              </svg>
              CSV
            </button>
            {memberCsvOpen&&(
              <div style={{position:"absolute",right:0,top:"calc(100% + 6px)",zIndex:9000,width:200,
                background:th.cardBg,border:`1px solid ${th.border}`,borderRadius:10,
                boxShadow:"0 8px 24px rgba(0,0,0,.15)",padding:"5px",animation:"fadeIn .12s ease"}}>
                <div style={{padding:"3px 10px 3px",fontSize:9,fontWeight:700,color:"#8b5cf6",textTransform:"uppercase",letterSpacing:.7}}>Members</div>
                {[
                  {label:"Import Members",isImport:true,onChange:csvHandlers.importMembers},
                  {label:"Export Members",onClick:csvHandlers.exportMembers},
                  {label:"Members Template",onClick:csvHandlers.templateMembers},
                ].map(item=>(
                  <label key={item.label}
                    style={{display:"flex",alignItems:"center",gap:8,padding:"7px 10px",
                      borderRadius:7,cursor:"pointer",fontSize:12,color:th.textPrimary,width:"100%"}}
                    className="row-hover"
                    onClick={item.isImport?undefined:()=>{item.onClick?.();setMemberCsvOpen(false);}}>
                    {item.isImport&&<input type="file" accept=".csv" style={{display:"none"}} onChange={e=>{item.onChange?.(e);setMemberCsvOpen(false);}}/>}
                    {item.label}
                  </label>
                ))}
              </div>
            )}
          </div>
        )}
        <button onClick={()=>openMemberModal(null)}
          style={{display:"flex",alignItems:"center",gap:5,padding:"6px 12px",borderRadius:8,border:"none",
            background:th.accent,color:"#fff",cursor:"pointer",fontSize:12,fontWeight:600,
            boxShadow:`0 2px 6px ${th.accent}44`}}>
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Add
        </button>
      </div>

      {/* Member list */}
      <div style={{flex:1,overflowY:"auto",WebkitOverflowScrolling:"touch",padding:"8px"}}>
        {projectMembers.length===0?(
<EmptyState type="members" title="No members yet" subtitle="Add your first team member" action={()=>openMemberModal(null)} actionLabel="Add Member" compact/>
        ):projectMembers.map(m=>{
          const cnt=allItems.filter(x=>x.assigneeId===m.id).length;
          const doneC=allItems.filter(x=>x.assigneeId===m.id&&x.status==="Done").length;
          const pct=cnt?Math.round((doneC/cnt)*100):0;
          const isSel=sel?.id===m.id;
          return(
            <div key={m.id} onClick={()=>setSel(isSel?null:m)}
              style={{
                display:"flex",alignItems:"center",gap:10,
                padding:"10px 12px",borderRadius:10,marginBottom:4,cursor:"pointer",
                background:isSel?th.accent+"0f":th.night?"rgba(255,255,255,0.02)":"rgba(0,0,0,0.01)",
                border:`1px solid ${isSel?th.accent+"30":th.border+"66"}`,
                transition:"all .12s",
              }}
              className={isSel?"":"row-hover"}>
              <div style={{position:"relative",flexShrink:0}}>
                <Avatar name={m.avatar} color={m.color} size={38}/>
                {/* Online dot */}
                <div style={{position:"absolute",bottom:0,right:0,width:10,height:10,borderRadius:"50%",
                  background:"#22c55e",border:`2px solid ${th.cardBg}`}}/>
              </div>
              <div style={{flex:1,minWidth:0}}>
                <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:2}}>
                  <span style={{color:th.textPrimary,fontSize:13,fontWeight:600,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{m.name}</span>
                  <span style={{fontSize:9,fontWeight:700,padding:"1px 6px",borderRadius:10,
                    background:ROLE_BG[m.role]||"transparent",color:ROLE_C[m.role]||th.textMuted,
                    flexShrink:0,textTransform:"uppercase",letterSpacing:.4}}>{m.role}</span>
                </div>
                <div style={{fontSize:10,color:th.textMuted,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",marginBottom:4}}>{m.email}</div>
                {/* Region + loaded holidays + leaves */}
                <div style={{display:"flex",gap:4,flexWrap:"wrap",marginBottom:cnt>0?4:0}}>
                  {m.region&&m.region!=="None"&&(()=>{
                    const rc=REGION_COLORS[m.region]||"#64748b";
                    const projHolCount=(project.holidays?.dates||[]).filter(h=>h.region===m.region).length;
                    return(
                      <span style={{fontSize:9,fontWeight:600,padding:"1px 6px",borderRadius:8,
                        background:rc+"15",color:rc,border:`1px solid ${rc}20`,
                        display:"inline-flex",alignItems:"center",gap:3,whiteSpace:"nowrap"}}>
                        <span style={{width:5,height:5,borderRadius:"50%",background:rc,display:"inline-block",flexShrink:0}}/>
                        {m.region}{projHolCount>0?` · ${projHolCount}h`:""}
                      </span>
                    );
                  })()}
                  {(m.leaves||[]).length>0&&(
                    <span style={{fontSize:9,fontWeight:600,padding:"1px 6px",borderRadius:8,
                      background:LEAVE_COLORS.Annual+"15",color:LEAVE_COLORS.Annual,
                      whiteSpace:"nowrap"}}>
                      {(m.leaves||[]).length}L
                    </span>
                  )}
                </div>
                {cnt>0&&(
                  <div style={{display:"flex",alignItems:"center",gap:5}}>
                    <div style={{flex:1,height:2,borderRadius:1,background:th.night?"rgba(255,255,255,0.1)":th.border,overflow:"hidden"}}>
                      <div style={{width:`${pct}%`,height:"100%",borderRadius:1,background:isSel?th.accent:"#22c55e",transition:"width .3s"}}/>
                    </div>
                    <span style={{fontSize:9,color:th.textFaint,flexShrink:0,whiteSpace:"nowrap"}}>{doneC}/{cnt}</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  // ── Member detail panel ──
  const MemberDetail=(
    <div style={{flex:1,overflow:"hidden",display:"flex",flexDirection:"column",background:th.cardBg}}>
      {sel?(
        <>
          {/* Hero header */}
          <div style={{
            padding:"20px 24px 16px",flexShrink:0,
            background:th.cardBg,
            borderBottom:`1px solid ${th.border}`,
          }}>
            {isSmall&&(
              <button onClick={()=>setSel(null)} className="btn-ghost"
                style={{background:"none",border:"none",color:th.textMuted,cursor:"pointer",
                  fontSize:12,padding:0,marginBottom:12,display:"flex",alignItems:"center",gap:4}}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
                Back
              </button>
            )}
            <div style={{display:"flex",alignItems:"flex-start",gap:14}}>
              <div style={{position:"relative",flexShrink:0}}>
                <Avatar name={sel.avatar} color={sel.color} size={52}/>
                <div style={{position:"absolute",bottom:2,right:2,width:12,height:12,borderRadius:"50%",
                  background:"#22c55e",border:`2px solid ${th.cardBg}`}}/>
              </div>
              <div style={{flex:1,minWidth:0}}>
                <div style={{display:"flex",alignItems:"center",gap:8,flexWrap:"wrap",marginBottom:3}}>
                  <span style={{fontSize:17,fontWeight:700,color:th.textPrimary,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>{sel.name}</span>
                  <span style={{fontSize:10,fontWeight:700,padding:"2px 8px",borderRadius:20,
                    background:ROLE_BG[sel.role],color:ROLE_C[sel.role],
                    textTransform:"uppercase",letterSpacing:.5}}>{sel.role}</span>
                </div>
                <div style={{fontSize:12,color:th.textMuted,marginBottom:8}}>{sel.email}</div>
                {/* Region + holidays loaded into project + leaves */}
                <div style={{display:"flex",flexWrap:"wrap",gap:5,marginBottom:4}}>
                  {sel.region&&sel.region!=="None"?(()=>{
                    const rc=REGION_COLORS[sel.region]||"#64748b";
                    // Count holidays loaded into this project for this member's region
                    const projectHolCount=(project.holidays?.dates||[]).filter(h=>h.region===sel.region).length;
                    return(
                      <span style={{display:"inline-flex",alignItems:"center",gap:4,
                        fontSize:10,fontWeight:600,padding:"2px 8px",borderRadius:10,
                        background:rc+"15",color:rc,border:`1px solid ${rc}25`}}>
                        <span style={{width:6,height:6,borderRadius:"50%",background:rc,flexShrink:0,display:"inline-block"}}/>
                        {sel.region}
                        {projectHolCount>0&&(
                          <span style={{opacity:.8}}>· {projectHolCount} holiday{projectHolCount!==1?"s":""} in project</span>
                        )}
                        {projectHolCount===0&&(
                          <span style={{opacity:.6}}>· not loaded in project</span>
                        )}
                      </span>
                    );
                  })():(
                    <span style={{fontSize:10,color:th.textFaint,padding:"2px 8px",borderRadius:10,
                      background:th.night?"rgba(255,255,255,0.05)":th.border}}>
                      No region set
                    </span>
                  )}
                  {(sel.leaves||[]).length>0&&(
                    <span style={{display:"inline-flex",alignItems:"center",gap:4,
                      fontSize:10,fontWeight:600,padding:"2px 8px",borderRadius:10,
                      background:LEAVE_COLORS.Annual+"15",color:LEAVE_COLORS.Annual,
                      border:`1px solid ${LEAVE_COLORS.Annual}25`}}>
                      {(sel.leaves||[]).length} leave{(sel.leaves||[]).length!==1?"s":""}
                    </span>
                  )}
                </div>
                <div style={{display:"flex",gap:6}}>
                  <button onClick={()=>openMemberModal(sel)}
                    style={{display:"flex",alignItems:"center",gap:5,padding:"5px 12px",borderRadius:7,
                      border:`1px solid ${th.border}`,background:"none",color:th.textMuted,
                      cursor:"pointer",fontSize:11,fontWeight:500}}
                    className="btn-ghost">
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                    Edit
                  </button>
                  <button onClick={()=>{onUpdateProject({...project,members:project.members.filter(x=>x!==sel.id)});showToast(`${sel.name} removed from team`,"delete");setSel(null);}}
                    style={{display:"flex",alignItems:"center",gap:5,padding:"5px 12px",borderRadius:7,
                      border:"1px solid #fecaca",background:"none",color:"#ef4444",
                      cursor:"pointer",fontSize:11,fontWeight:500}}>
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="23" y1="11" x2="17" y2="11"/></svg>
                    Remove
                  </button>
                </div>
              </div>
              {/* Completion ring */}
              {!isSmall&&memberItems.length>0&&(
                <div style={{flexShrink:0,display:"flex",flexDirection:"column",alignItems:"center",gap:4}}>
                  <svg width={52} height={52}>
                    <circle cx={26} cy={26} r={22} fill="none" stroke={th.border} strokeWidth={4}/>
                    <circle cx={26} cy={26} r={22} fill="none" stroke="#22c55e" strokeWidth={4}
                      strokeDasharray={`${(completion/100)*138.2} 138.2`}
                      strokeDashoffset={34.6} strokeLinecap="round"
                      style={{transition:"stroke-dasharray .4s"}}/>
                    <text x={26} y={30} textAnchor="middle" fontSize={11} fontWeight="700" fill={th.textPrimary}>{completion}%</text>
                  </svg>
                  <span style={{fontSize:9,color:th.textMuted}}>Complete</span>
                </div>
              )}
            </div>
          </div>

          {/* Stats row */}
          <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:0,borderBottom:`1px solid ${th.border}`,flexShrink:0,background:th.cardBg}}>
            {[
              {label:"Total",value:memberItems.length,color:th.accent,icon:"📋"},
              {label:"Done",value:done,color:"#22c55e",icon:"✅"},
              {label:"Active",value:active,color:"#3b82f6",icon:"⚡"},
              {label:"Blocked",value:blocked,color:"#ef4444",icon:"🚫"},
            ].map(({label,value,color,icon})=>(
              <div key={label} style={{padding:"12px 16px",borderRight:`1px solid ${th.border}`,textAlign:"center"}}>
                <div style={{fontSize:20,fontWeight:800,color,fontFamily:"'Plus Jakarta Sans',sans-serif",lineHeight:1}}>{value}</div>
                <div style={{fontSize:10,color:th.textMuted,marginTop:3,fontWeight:500}}>{label}</div>
              </div>
            ))}
          </div>

          {/* Assigned items */}
          <div style={{flex:1,overflowY:"auto",WebkitOverflowScrolling:"touch"}}>
            <div style={{padding:"10px 16px 6px",display:"flex",alignItems:"center",gap:6}}>
              <span style={{fontSize:11,fontWeight:700,color:th.textMuted,textTransform:"uppercase",letterSpacing:.8}}>Assigned Tasks</span>
              <span style={{fontSize:10,color:th.textFaint,background:th.night?"rgba(255,255,255,0.06)":th.border,
                padding:"1px 7px",borderRadius:10,fontWeight:600}}>{memberItems.length}</span>
            </div>
            {memberItems.length===0?(
<EmptyState type="assigned" title="No tasks assigned" subtitle="This member has no tasks yet" compact/>
            ):memberItems.map((t,i)=>{
              const meta=(typeMeta||TYPE_META)[t.type]||(typeMeta||TYPE_META).Task||TYPE_META.Task;
              const sc=COLORS_S[t.status]||"#9ca3af";
              const prioColor={"Urgent":"#ef4444","High":"#f97316","Normal":"#3b82f6","Low":"#9ca3af"}[t.priority]||"#9ca3af";
              return(
                <div key={t.id+i} className="row-hover"
                  style={{display:"flex",alignItems:"center",gap:10,
                    padding:"9px 16px",
                    borderBottom:`1px solid ${th.night?"rgba(255,255,255,0.04)":"rgba(0,0,0,0.04)"}`,
                    background:"transparent",cursor:"default"}}>
                  <div style={{width:3,height:32,borderRadius:2,background:meta.color,flexShrink:0}}/>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{display:"flex",alignItems:"center",gap:5,marginBottom:3}}>
                      <span style={{fontSize:10,flexShrink:0}}>{meta.icon}</span>
                      <span style={{fontSize:13,fontWeight:500,color:th.textPrimary,
                        overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",
                        textDecoration:t.status==="Done"?"line-through":"none"}}>{t.name}</span>
                    </div>
                    <div style={{display:"flex",alignItems:"center",gap:6}}>
                      <span style={{fontSize:9,fontWeight:600,padding:"1px 6px",borderRadius:10,
                        background:sc+"18",color:sc}}>{t.status}</span>
                      <span style={{fontSize:9,fontWeight:600,padding:"1px 6px",borderRadius:10,
                        background:prioColor+"18",color:prioColor}}>{t.priority}</span>
                    </div>
                  </div>
                  <div style={{flexShrink:0,minWidth:50}}>
                    <div style={{display:"flex",alignItems:"center",gap:4,marginBottom:2,justifyContent:"flex-end"}}>
                      <span style={{fontSize:9,color:th.textFaint,fontWeight:600}}>{t.progress||0}%</span>
                    </div>
                    <div style={{width:50,height:3,borderRadius:2,background:th.night?"rgba(255,255,255,0.1)":th.border,overflow:"hidden"}}>
                      <div style={{width:`${t.progress||0}%`,height:"100%",borderRadius:2,background:meta.color,transition:"width .3s"}}/>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* ── Leave management ── */}
          <div style={{borderTop:`1px solid ${th.border}`,flexShrink:0}}>
            <div style={{padding:"10px 16px 6px",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
              <div style={{display:"flex",alignItems:"center",gap:6}}>
                <span style={{fontSize:11,fontWeight:700,color:th.textMuted,textTransform:"uppercase",letterSpacing:.8}}>Leaves</span>
                {(sel.leaves||[]).length>0&&(
                  <span style={{fontSize:10,color:th.textFaint,background:th.night?"rgba(255,255,255,0.06)":th.border,
                    padding:"1px 7px",borderRadius:10,fontWeight:600}}>{(sel.leaves||[]).length}</span>
                )}
              </div>
              <button onClick={()=>setAddingLeave(true)}
                style={{display:"flex",alignItems:"center",gap:4,padding:"4px 10px",borderRadius:7,
                  border:`1px solid ${th.accent}`,background:th.accent+"12",color:th.accent,
                  cursor:"pointer",fontSize:11,fontWeight:600}}>
                + Add Leave
              </button>
            </div>

            {addingLeave&&(
              <div style={{margin:"0 12px 10px",padding:"12px",borderRadius:10,
                border:`1px solid ${th.border}`,background:th.night?"rgba(255,255,255,0.03)":th.panelBg}}>
                <div style={{display:"flex",flexDirection:"column",gap:8}}>
                  <div style={{display:"flex",gap:8}}>
                    <select value={newLeave.type} onChange={e=>setNewLeave(v=>({...v,type:e.target.value}))}
                      style={{...mkIS(th),flex:1,height:32,fontSize:12}}>
                      {LEAVE_TYPES.map(t=><option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div style={{display:"flex",gap:6,alignItems:"center"}}>
                    <input type="date" value={newLeave.startDate} onChange={e=>setNewLeave(v=>({...v,startDate:e.target.value}))}
                      style={{...mkIS(th),flex:1,height:32,fontSize:12}}/>
                    <span style={{color:th.textFaint,fontSize:11}}>to</span>
                    <input type="date" value={newLeave.endDate} onChange={e=>setNewLeave(v=>({...v,endDate:e.target.value}))}
                      style={{...mkIS(th),flex:1,height:32,fontSize:12}}/>
                  </div>
                  <input placeholder="Note (optional)" value={newLeave.note}
                    onChange={e=>setNewLeave(v=>({...v,note:e.target.value}))}
                    style={{...mkIS(th),height:30,fontSize:12}}/>
                  <div style={{display:"flex",gap:6,justifyContent:"flex-end"}}>
                    <button onClick={()=>setAddingLeave(false)}
                      style={{padding:"4px 12px",borderRadius:7,border:`1px solid ${th.border}`,
                        background:"none",color:th.textMuted,cursor:"pointer",fontSize:11}}>Cancel</button>
                    <button onClick={()=>{
                      if(!newLeave.startDate||!newLeave.endDate)return;
                      const leave={id:"lv"+uid(),type:newLeave.type,startDate:newLeave.startDate,endDate:newLeave.endDate,note:newLeave.note};
                      const updated={...sel,leaves:[...(sel.leaves||[]),leave]};
                      setMembers(prev=>prev.map(m=>m.id===sel.id?updated:m));
                      setSel(updated);
                      setAddingLeave(false);
                      setNewLeave({type:"Annual",startDate:toISO(new Date()),endDate:toISO(new Date()),note:""});
                    }}
                      style={{padding:"4px 12px",borderRadius:7,border:"none",
                        background:th.accent,color:"#fff",cursor:"pointer",fontSize:11,fontWeight:600}}>Save</button>
                  </div>
                </div>
              </div>
            )}

            {(sel.leaves||[]).length===0&&!addingLeave&&(
              <div style={{padding:"8px 16px 12px",fontSize:12,color:th.textFaint}}>No leaves recorded.</div>
            )}
            <div style={{maxHeight:180,overflowY:"auto"}}>
              {(sel.leaves||[]).map((lv,li)=>{
                const lc=LEAVE_COLORS[lv.type]||th.accent;
                return(
                  <div key={lv.id||li} style={{display:"flex",alignItems:"center",gap:8,
                    padding:"7px 16px",borderTop:`1px solid ${th.border}22`}}>
                    <div style={{width:8,height:8,borderRadius:2,background:lc,flexShrink:0}}/>
                    <div style={{flex:1,minWidth:0}}>
                      <div style={{fontSize:11,fontWeight:600,color:th.textPrimary}}>{lv.type}</div>
                      <div style={{fontSize:10,color:th.textFaint}}>{lv.startDate} → {lv.endDate}{lv.note?` · ${lv.note}`:""}</div>
                    </div>
                    <button onClick={()=>{
                      const updated={...sel,leaves:(sel.leaves||[]).filter((_,i)=>i!==li)};
                      setMembers(prev=>prev.map(m=>m.id===sel.id?updated:m));
                      setSel(updated);
                    }}
                      style={{background:"none",border:"none",color:th.textFaint,cursor:"pointer",
                        fontSize:12,padding:"2px 4px",borderRadius:4,flexShrink:0}}
                      className="btn-ghost">✕</button>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      ):(
<EmptyState type="members" title="Select a member" subtitle="Click any team member to view their assigned tasks and progress"/>
      )}
    </div>
  );

  return(
    <div style={{display:"flex",height:"100%",overflow:"hidden"}}>
      {isSmall?(
        <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden"}}>
          {sel ? MemberDetail : MemberList}
        </div>
      ):(
        <>
          <div style={{width:280,borderRight:`1px solid ${th.border}`,flexShrink:0,display:"flex",flexDirection:"column",overflow:"hidden",borderRadius:"0 0 0 14px"}}>
            {MemberList}
          </div>
          {MemberDetail}
        </>
      )}
      {editMember!==undefined&&(
        <MemberModal
          member={editMember}
          project={project}
          onSave={(form)=>{
            const exists=members.find(m=>m.id===form.id);
            if(exists){setMembers(prev=>prev.map(m=>m.id===form.id?form:m));showToast(`${form.name} updated`,"success");}
            else{setMembers(prev=>[...prev,form]);onUpdateProject({...project,members:[...project.members,form.id]});showToast(`${form.name} added to team`,"success");}
            setEditMember(undefined);
          }}
          onClose={()=>setEditMember(undefined)}
        />
      )}
    </div>
  );
}

// ─── PROJECT CARD (shared between Dashboard and Projects list) ─────────────
function ProjectCard({project,members,onClick}){
  const th=useTheme();
  const allTasks=useMemo(()=>collectAll(project.tasks||[]),[project.tasks]);
  const done=allTasks.filter(t=>t.status==="Done").length;
  const total=allTasks.length;
  const inProgress=allTasks.filter(t=>t.status==="In Progress").length;
  const pct=total?Math.round(allTasks.reduce((s,t)=>s+(t.progress||0),0)/total):0;
  const projectMembers=(project.members||[]).map(id=>members.find(m=>m.id===id)).filter(Boolean);
  const validDate=(s)=>s&&typeof s==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!isNaN(new Date(s));
  const endDates=allTasks.filter(t=>validDate(t.endDate)).map(t=>t.endDate).sort();
  const dueDate=endDates[endDates.length-1];
  const statusColors={Active:"#22c55e",Planning:"#f59e0b",Completed:"#3b82f6",Paused:"#9ca3af"};
  const projStatus=project.status||"Active";
  const color=project.color||th.accent;

  // Deadline badge
  const deadlineBadge=()=>{
    if(!dueDate)return null;
    const end=new Date(dueDate); end.setHours(0,0,0,0);
    const now=new Date(); now.setHours(0,0,0,0);
    const diff=Math.round((end-now)/86400000);
    if(pct>=100)return null;
    if(diff<0)return{label:`${Math.abs(diff)}d overdue`,color:"#ef4444",bg:"#ef444418"};
    if(diff===0)return{label:"Due today",color:"#f97316",bg:"#f9731618"};
    if(diff<=7)return{label:`${diff}d left`,color:"#f97316",bg:"#f9731618"};
    if(diff<=30)return{label:`${diff}d left`,color:th.textMuted,bg:th.night?"rgba(255,255,255,0.06)":th.border};
    return null;
  };
  const badge=deadlineBadge();

  // Progress ring
  const R=22, C=2*Math.PI*R;
  const stroke=pct===100?"#22c55e":color;

  return(
    <div className="proj-card" onClick={onClick}
      style={{background:th.cardBg,border:`1px solid ${th.border}`,borderRadius:14,
        cursor:"pointer",transition:"all .18s",display:"flex",flexDirection:"column",
        overflow:"hidden",position:"relative"}}>

      {/* Color accent strip */}
      <div style={{height:4,background:color,flexShrink:0,
        opacity: projStatus==="Paused"?0.4:0.85}}/>

      <div style={{padding:"14px 16px 16px",display:"flex",flexDirection:"column",gap:11,flex:1}}>

        {/* Header: name + status */}
        <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:8}}>
          <span style={{fontWeight:700,fontSize:14,color:th.textPrimary,
            overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",flex:1,lineHeight:1.3}}>
            {project.name}
          </span>
          <span style={{
            fontSize:10,fontWeight:600,padding:"2px 8px",borderRadius:20,flexShrink:0,whiteSpace:"nowrap",
            background:statusColors[projStatus]+"18",color:statusColors[projStatus],
            border:`1px solid ${statusColors[projStatus]}30`}}>
            {projStatus}
          </span>
        </div>

        {/* Description — single line with title tooltip for full text */}
        <p title={project.description||""}
          style={{color:th.textMuted,fontSize:12,lineHeight:1.45,margin:0,
            overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>
          {project.description||"No description"}
        </p>

        {/* Progress ring + stats */}
        <div style={{display:"flex",alignItems:"center",gap:14}}>
          {/* Ring */}
          <div style={{position:"relative",flexShrink:0,width:52,height:52}}>
            <svg width={52} height={52} style={{transform:"rotate(-90deg)"}}>
              <circle cx={26} cy={26} r={R} fill="none"
                stroke={th.night?"rgba(255,255,255,0.08)":th.border} strokeWidth={4}/>
              <circle cx={26} cy={26} r={R} fill="none"
                stroke={stroke} strokeWidth={4}
                strokeDasharray={`${(pct/100)*C} ${C}`}
                strokeLinecap="round"
                style={{transition:"stroke-dasharray .4s"}}/>
            </svg>
            <div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center"}}>
              <span style={{fontSize:11,fontWeight:800,color:th.textPrimary,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>{pct}%</span>
            </div>
          </div>
          {/* Task counts */}
          <div style={{flex:1,minWidth:0}}>
            <div style={{fontSize:12,color:th.textPrimary,fontWeight:600,marginBottom:3}}>{done}/{total} tasks done</div>
            {inProgress>0&&(
              <div style={{fontSize:11,color:"#3b82f6"}}>{inProgress} in progress</div>
            )}
            {badge&&(
              <div style={{marginTop:4,display:"inline-flex",alignItems:"center",
                fontSize:10,fontWeight:600,padding:"2px 7px",borderRadius:8,
                background:badge.bg,color:badge.color}}>
                {badge.label}
              </div>
            )}
          </div>
        </div>

        {/* Footer: avatar stack + member count */}
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginTop:"auto"}}>
          {/* Avatar stack */}
          <div style={{display:"flex",alignItems:"center"}}>
            {projectMembers.slice(0,4).map((m,i)=>(
              <div key={m.id} title={m.name}
                style={{marginLeft:i===0?0:-8,zIndex:4-i,position:"relative",
                  border:`2px solid ${th.cardBg}`,borderRadius:"50%"}}>
                <Avatar name={m.avatar} color={m.color} size={24}/>
              </div>
            ))}
            {projectMembers.length>4&&(
              <div style={{marginLeft:-8,width:24,height:24,borderRadius:"50%",
                background:th.border,border:`2px solid ${th.cardBg}`,
                display:"flex",alignItems:"center",justifyContent:"center",
                fontSize:9,fontWeight:700,color:th.textMuted,zIndex:0}}>
                +{projectMembers.length-4}
              </div>
            )}
            {projectMembers.length===0&&(
              <span style={{fontSize:11,color:th.textFaint}}>No members</span>
            )}
          </div>
          <span style={{color:th.accent,fontSize:12,fontWeight:600,
            display:"flex",alignItems:"center",gap:3}}>
            Open
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
          </span>
        </div>

      </div>
    </div>
  );
}

function DashboardView({projects,members,onSelectProject,onAddProject,onViewAllProjects}){
  const th=useTheme();
  const {isMobile,isTablet}=useBreakpoint();
  const isSmall=isMobile||isTablet;
  const allTasks=useMemo(()=>projects.flatMap(p=>collectAll(p.tasks||[])),[projects]);
  const inProgress=allTasks.filter(t=>t.status==="In Progress").length;
  const today=new Date();
  const overdue=allTasks.filter(t=>t.endDate&&new Date(t.endDate)<today&&t.status!=="Done").length;
  const toDo=allTasks.filter(t=>t.status==="To Do").length;
  const done=allTasks.filter(t=>t.status==="Done").length;
  const totalPie=toDo+inProgress+done||1;
  const DONUT_R=60,DONUT_C=80,STROKE=18;
  const circ=2*Math.PI*DONUT_R;
  const seg=(n)=>(n/totalPie)*circ;
  const donutSegs=[
    {color:"#9ca3af",val:toDo,label:"To Do"},
    {color:th.accent,val:inProgress,label:"In Progress"},
    {color:"#f59e0b",val:done,label:"Done"},
  ];
  let offset=0;
  const recentTasks=allTasks.slice().sort((a,b)=>new Date(b.updatedAt||b.createdAt||0)-new Date(a.updatedAt||a.createdAt||0)).slice(0,8);
  const taskProj=(t)=>projects.find(p=>collectAll(p.tasks||[]).some(x=>x.id===t.id));
  const latestProjects=[...projects].sort((a,b)=>new Date(b.createdAt||0)-new Date(a.createdAt||0)).slice(0,4);

  const STATS=[
    {label:"Projects",value:projects.length,iconBg:"#eef2ff",iconColor:"#5b5bd6",
      icon:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>},
    {label:"Total Tasks",value:allTasks.length,iconBg:"#f3f0ff",iconColor:"#7c3aed",
      icon:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>},
    {label:"In Progress",value:inProgress,iconBg:"#eff6ff",iconColor:"#3b82f6",
      icon:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>},
    {label:"Overdue",value:overdue,iconBg:"#fef2f2",iconColor:"#ef4444",
      icon:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>},
  ];

  return(
    <div style={{flex:1,overflowY:"auto",overflowX:"hidden",WebkitOverflowScrolling:"touch",padding:isSmall?"16px":"24px 28px",boxSizing:"border-box"}}>
      <div style={{marginBottom:isSmall?14:20}}>
        <h1 style={{fontSize:isSmall?18:22,fontWeight:700,color:th.textPrimary,margin:0}}>Dashboard</h1>
        <p style={{color:th.textMuted,fontSize:12,marginTop:3}}>Overview of your projects and tasks</p>
      </div>

      {isSmall?(
        /* ── Mobile: fully stacked single column ── */
        <div style={{display:"flex",flexDirection:"column",gap:16}}>

          {/* Stat cards 2×2 */}
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
            {STATS.map(s=>(
              <div key={s.label} style={{background:th.cardBg,border:`1px solid ${th.border}`,borderRadius:12,padding:"12px 14px",display:"flex",alignItems:"center",justifyContent:"space-between",minWidth:0,overflow:"hidden"}}>
                <div style={{minWidth:0}}>
                  <div style={{color:th.textMuted,fontSize:10,marginBottom:4}}>{s.label}</div>
                  <div style={{color:th.textPrimary,fontSize:22,fontWeight:700,lineHeight:1}}>{s.value}</div>
                </div>
                <div style={{width:36,height:36,borderRadius:9,background:s.iconBg,display:"flex",alignItems:"center",justifyContent:"center",color:s.iconColor,flexShrink:0}}>
                  {s.icon}
                </div>
              </div>
            ))}
          </div>

          {/* Projects single column */}
          <div>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:10}}>
              <h2 style={{fontSize:13,fontWeight:600,color:th.textPrimary,margin:0}}>Projects</h2>
              {projects.length>4&&(
                <button onClick={onViewAllProjects} style={{background:"none",border:"none",color:th.accent,cursor:"pointer",fontSize:12,fontWeight:500,padding:0}}>
                  View all {projects.length} →
                </button>
              )}
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:10}}>
              {latestProjects.map(p=><ProjectCard key={p.id} project={p} members={members} onClick={()=>onSelectProject(p)}/>)}
            </div>
          </div>

          {/* Task Distribution horizontal on mobile */}
          <div>
            <h2 style={{fontSize:13,fontWeight:600,color:th.textPrimary,margin:"0 0 10px"}}>Task Distribution</h2>
            <div style={{background:th.cardBg,border:`1px solid ${th.border}`,borderRadius:12,padding:"14px 16px",display:"flex",alignItems:"center",gap:16}}>
              <svg width={DONUT_C*1.4} height={DONUT_C*1.4} viewBox={`0 0 ${DONUT_C*2} ${DONUT_C*2}`} style={{flexShrink:0}}>
                {donutSegs.map((seg_,i)=>{
                  const dash=seg(seg_.val);
                  const gap=circ-dash;
                  const el=<circle key={i} cx={DONUT_C} cy={DONUT_C} r={DONUT_R}
                    fill="none" stroke={seg_.color} strokeWidth={STROKE}
                    strokeDasharray={`${dash} ${gap}`}
                    strokeDashoffset={-offset}
                    transform={`rotate(-90 ${DONUT_C} ${DONUT_C})`}/>;
                  offset+=dash;
                  return el;
                })}
              </svg>
              <div style={{display:"flex",flexDirection:"column",gap:8,flex:1}}>
                {donutSegs.map(s=>(
                  <div key={s.label} style={{display:"flex",alignItems:"center",gap:7,fontSize:12,color:th.textMuted}}>
                    <span style={{width:8,height:8,borderRadius:"50%",background:s.color,flexShrink:0,display:"inline-block"}}/>
                    <span style={{flex:1}}>{s.label}</span>
                    <span style={{fontWeight:600,color:th.textPrimary,fontSize:11}}>({s.val})</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Recent Tasks */}
          <div>
            <h2 style={{fontSize:13,fontWeight:600,color:th.textPrimary,marginBottom:10}}>Recent Tasks</h2>
            <div style={{background:th.cardBg,border:`1px solid ${th.border}`,borderRadius:12,overflow:"hidden"}}>
              {recentTasks.length===0?(
<EmptyState type="tasks" title="No tasks yet" subtitle="Tasks will appear here once created" compact/>
              ):recentTasks.map((t,i)=>{
                const p=taskProj(t);
                const sc=COLORS_S[t.status]||"#6b7280";
                return(
                  <div key={t.id+i} style={{display:"flex",alignItems:"center",gap:10,padding:"10px 14px",borderBottom:i<recentTasks.length-1?`1px solid ${th.border}`:"none"}}>
                    <span style={{width:7,height:7,borderRadius:"50%",background:p?.color||sc,flexShrink:0,display:"inline-block"}}/>
                    <div style={{flex:1,minWidth:0}}>
                      <div style={{fontSize:12,fontWeight:500,color:th.textPrimary,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{t.name}</div>
                      <div style={{fontSize:11,color:th.textMuted}}>{p?.name||""}</div>
                    </div>
                    <span style={{fontSize:10,whiteSpace:"nowrap",background:sc+"15",padding:"2px 8px",borderRadius:20,fontWeight:500,color:sc}}>
                      {t.status==="To Do"?"todo":t.status==="In Progress"?"in progress":t.status==="Done"?"done":t.status==="In Review"?"in review":"blocked"}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ):(
        /* ── Desktop: CSS grid layout ── */
        <div style={{
          display:"grid",
          gridTemplateColumns:"minmax(0,1fr) 260px",
          gridTemplateRows:"auto auto auto",
          gridTemplateAreas:`"stats stats" "projects donut" "recent recent"`,
          gap:"18px",
          alignItems:"stretch",
          minWidth:0,
        }}>
          {/* Stat cards */}
          <div style={{gridArea:"stats",display:"grid",gridTemplateColumns:"repeat(4,minmax(0,1fr))",gap:12,minWidth:0,alignSelf:"start"}}>
            {STATS.map(s=>(
              <div key={s.label} className="stat-card" style={{background:th.cardBg,border:`1px solid ${th.border}`,borderRadius:12,padding:"14px 16px",display:"flex",alignItems:"center",justifyContent:"space-between",transition:"box-shadow .18s",minWidth:0,overflow:"hidden"}}>
                <div style={{minWidth:0}}>
                  <div style={{color:th.textMuted,fontSize:11,fontWeight:400,marginBottom:6}}>{s.label}</div>
                  <div style={{color:th.textPrimary,fontSize:26,fontWeight:700,lineHeight:1}}>{s.value}</div>
                </div>
                <div style={{width:42,height:42,borderRadius:11,background:s.iconBg,display:"flex",alignItems:"center",justifyContent:"center",color:s.iconColor,flexShrink:0}}>
                  {s.icon}
                </div>
              </div>
            ))}
          </div>

          {/* Projects 2-col */}
          <div style={{gridArea:"projects",minWidth:0,alignSelf:"start"}}>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:12}}>
              <h2 style={{fontSize:14,fontWeight:600,color:th.textPrimary,margin:0}}>Projects</h2>
              {projects.length>4&&(
                <button onClick={onViewAllProjects} style={{background:"none",border:"none",color:th.accent,cursor:"pointer",fontSize:12,fontWeight:500,padding:0}}>
                  View all {projects.length} →
                </button>
              )}
            </div>
            {projects.length===0?(
              <div style={{background:th.cardBg,border:`1px solid ${th.border}`,borderRadius:12,padding:32,textAlign:"center",color:th.textMuted}}>
                <div style={{fontSize:28,marginBottom:8}}>📁</div>

                <button onClick={onAddProject} style={{padding:"7px 16px",borderRadius:8,border:"none",background:th.accent,color:"#fff",cursor:"pointer",fontSize:12,fontWeight:600}}>+ New Project</button>
              </div>
            ):(
              <div style={{display:"grid",gridTemplateColumns:"repeat(2,minmax(0,1fr))",gap:12}}>
                {latestProjects.map(p=><ProjectCard key={p.id} project={p} members={members} onClick={()=>onSelectProject(p)}/>)}
              </div>
            )}
          </div>

          {/* Task Distribution */}
          <div style={{gridArea:"donut",display:"flex",flexDirection:"column",alignSelf:"stretch"}}>
            <h2 style={{fontSize:14,fontWeight:600,color:th.textPrimary,margin:"0 0 12px"}}>Task Distribution</h2>
            <div style={{background:th.cardBg,border:`1px solid ${th.border}`,borderRadius:12,padding:"18px",display:"flex",flexDirection:"column",gap:14,flex:1}}>
              <div style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center"}}>
                <svg width={DONUT_C*2} height={DONUT_C*2} viewBox={`0 0 ${DONUT_C*2} ${DONUT_C*2}`}>
                  {donutSegs.map((seg_,i)=>{
                    const dash=seg(seg_.val);
                    const gap=circ-dash;
                    const el=<circle key={i} cx={DONUT_C} cy={DONUT_C} r={DONUT_R}
                      fill="none" stroke={seg_.color} strokeWidth={STROKE}
                      strokeDasharray={`${dash} ${gap}`}
                      strokeDashoffset={-offset}
                      transform={`rotate(-90 ${DONUT_C} ${DONUT_C})`}/>;
                    offset+=dash;
                    return el;
                  })}
                </svg>
              </div>
              <div style={{display:"flex",flexDirection:"column",gap:8}}>
                {donutSegs.map(s=>(
                  <div key={s.label} style={{display:"flex",alignItems:"center",gap:8,fontSize:12,color:th.textMuted}}>
                    <span style={{width:9,height:9,borderRadius:"50%",background:s.color,flexShrink:0,display:"inline-block"}}/>
                    <span style={{flex:1}}>{s.label}</span>
                    <span style={{fontWeight:600,color:th.textPrimary,fontSize:11}}>({s.val})</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Recent Tasks */}
          <div style={{gridArea:"recent",minWidth:0,alignSelf:"start"}}>
            <h2 style={{fontSize:14,fontWeight:600,color:th.textPrimary,marginBottom:12}}>Recent Tasks</h2>
            <div style={{background:th.cardBg,border:`1px solid ${th.border}`,borderRadius:12,overflow:"hidden"}}>
              {recentTasks.length===0?(
                <EmptyState type="gantt" title="No tasks yet" subtitle="Add tasks to see them on the timeline" compact/>
              ):recentTasks.map((t,i)=>{
                const p=taskProj(t);
                const sc=COLORS_S[t.status]||"#6b7280";
                return(
                  <div key={t.id+i} className="row-hover" style={{display:"flex",alignItems:"center",gap:10,padding:"10px 16px",borderBottom:i<recentTasks.length-1?`1px solid ${th.border}`:"none"}}>
                    <span style={{width:7,height:7,borderRadius:"50%",background:p?.color||sc,flexShrink:0,display:"inline-block"}}/>
                    <div style={{flex:1,minWidth:0}}>
                      <div style={{fontSize:12,fontWeight:500,color:th.textPrimary,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{t.name}</div>
                      <div style={{fontSize:11,color:th.textMuted}}>{p?.name||""}</div>
                    </div>
                    <span style={{fontSize:11,whiteSpace:"nowrap",background:sc+"15",padding:"2px 9px",borderRadius:20,fontWeight:500,color:sc}}>
                      {t.status==="To Do"?"todo":t.status==="In Progress"?"in progress":t.status==="In Review"?"in review":t.status==="Done"?"done":"blocked"}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── CSV HELPERS ─────────────────────────────────────────────────────────────
function tasksToCSV(tasks,members){
  const memberMap={};(members||[]).forEach(m=>memberMap[m.id]=m);
  const rows=[];
  const walk=(items,parentName="")=>{
    items.forEach(t=>{
      const assignee=memberMap[t.assigneeId];
      const assigneeName=assignee?assignee.name:"";
      const group=parentName?"":t.group||"";
      rows.push([
        `"${(t.name||"").replace(/"/g,'""')}"`,
        t.type||"Task",
        group,
        t.status||"To Do",
        t.priority||"Normal",
        toDisplay(t.startDate||""),
        toDisplay(t.endDate||""),
        t.progress||0,
        `"${(t.description||"").replace(/"/g,'""')}"`,
        `"${assigneeName.replace(/"/g,'""')}"`,
        `"${parentName.replace(/"/g,'""')}"`,
      ]);
      if(t.children&&t.children.length)walk(t.children,t.name||"");
    });
  };
  walk(tasks);
  const header=["Task Name","Type","Group","Status","Priority","Start Date (DD/MM/YYYY)","End Date (DD/MM/YYYY)","Progress","Description","Assignee","Parent Task Name"];
  return[header.join(","),...rows.map(r=>r.join(","))].join("\n");
}

function membersToCSV(members){
  const header=["Name","Email","Role"];
  const rows=(members||[]).map(m=>[
    `"${(m.name||"").replace(/"/g,'""')}"`,
    `"${(m.email||"").replace(/"/g,'""')}"`,
    m.role||"Member",
  ]);
  return[header.join(","),...rows.map(r=>r.join(","))].join("\n");
}

const CSV_TEMPLATE_TASKS=[
  "Task Name,Type,Group,Status,Priority,Start Date (DD/MM/YYYY),End Date (DD/MM/YYYY),Progress,Description,Assignee,Parent Task Name",
  "Website Redesign,Epic,Design,In Progress,High,01/01/2026,31/03/2026,40,Full redesign of company website,,",
  "Create wireframes,Task,,To Do,Normal,01/01/2026,10/01/2026,0,Initial wireframes,Alice Chen,Website Redesign",
  "Design mockups,Task,,To Do,Normal,11/01/2026,20/01/2026,0,Hi-fi mockups,Bob Martin,Website Redesign",
].join("\n");

const CSV_TEMPLATE_MEMBERS=[
  "Name,Email,Role",
  "Alice Chen,alice@company.com,Admin",
  "Bob Martin,bob@company.com,Member",
  "Carol Singh,carol@company.com,Member",
].join("\n");

function downloadCSV(filename,csv){
  const blob=new Blob([csv],{type:"text/csv"});
  const url=URL.createObjectURL(blob);
  const a=document.createElement("a");
  a.href=url;a.download=filename;a.click();
  URL.revokeObjectURL(url);
}

function holidaysToCSV(holidays){
  const header=["Date (YYYY-MM-DD)","Holiday Name","Region"];
  const rows=(holidays||[]).map(h=>[
    h.date||"",
    `"${(h.name||"").replace(/"/g,'""')}"`,
    h.region||"Custom",
  ]);
  return[header.join(","),...rows.map(r=>r.join(","))].join("\n");
}

const CSV_TEMPLATE_HOLIDAYS=[
  "Date (YYYY-MM-DD),Holiday Name,Region",
  "2026-01-01,New Year's Day,UAE",
  "2026-01-26,Republic Day,India",
  "2026-03-23,Pakistan Day,Pakistan",
  "2026-12-25,Christmas Day,Custom",
].join("\n");

// ─── PROJECTS LIST VIEW ───────────────────────────────────────────────────────
function ProjectsListView({projects,members,onSelectProject,onAddProject,onUpdateProject,onUpdateMembers}){
  const th=useTheme();
  const {isMobile}=useBreakpoint();
  const [search,setSearch]=useState("");
  const [page,setPage]=useState(1);
  const containerRef=useRef(null);
  const [perPage,setPerPage]=useState(9);

  useEffect(()=>{
    const el=containerRef.current; if(!el)return;
    const calc=()=>{
      const w=el.clientWidth;
      const h=window.innerHeight;
      // Card min width 280px + 16px gap → cols
      const cols=Math.max(1,Math.floor((w+16)/(280+16)));
      // Available height: viewport minus ~180px for header/search/padding
      const rows=Math.max(1,Math.floor((h-220)/(200+16)));
      setPerPage(cols*rows);
    };
    const ro=new ResizeObserver(calc);
    ro.observe(el);
    calc();
    return()=>ro.disconnect();
  },[]);

  const filtered=projects.filter(p=>p.name.toLowerCase().includes(search.toLowerCase())||
    (p.description||"").toLowerCase().includes(search.toLowerCase()));
  const totalPages=Math.max(1,Math.ceil(filtered.length/perPage));
  const currentPage=Math.min(page,totalPages);
  const paginated=filtered.slice((currentPage-1)*perPage,currentPage*perPage);
  const handleSearch=(v)=>{setSearch(v);setPage(1);};
  return(
    <div ref={containerRef} style={{flex:1,overflowY:"auto",WebkitOverflowScrolling:"touch",padding:"28px 32px"}}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:6}}>
        <div>
          <h1 style={{fontSize:24,fontWeight:700,color:th.textPrimary,margin:0}}>Projects</h1>
          <p style={{color:th.textMuted,fontSize:14,marginTop:4}}>{filtered.length} project{filtered.length!==1?"s":""}</p>
        </div>
        <button onClick={onAddProject} style={{padding:"10px 18px",borderRadius:8,border:"none",background:th.accent,color:"#fff",cursor:"pointer",fontSize:13,fontWeight:600,display:"flex",alignItems:"center",gap:6,flexShrink:0}}>
          + New Project
        </button>
      </div>

      {/* Search */}
      <div style={{position:"relative",maxWidth:320,marginBottom:22}}>
        <span style={{position:"absolute",left:10,top:"50%",transform:"translateY(-50%)",color:th.textFaint,pointerEvents:"none",display:"flex"}}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        </span>
        <input value={search} onChange={e=>handleSearch(e.target.value)} placeholder="Search projects..."
          style={{...mkIS(th),paddingLeft:32,height:36,fontSize:13,borderRadius:20}}/>
        {search&&<button onClick={()=>handleSearch("")} style={{position:"absolute",right:10,top:"50%",transform:"translateY(-50%)",background:"none",border:"none",color:th.textMuted,cursor:"pointer",fontSize:14,lineHeight:1,padding:0}}>×</button>}
      </div>

      {/* Grid */}
      {filtered.length===0?(
        <EmptyState
          type={search?"search":"projects"}
          title={search?`No results for "${search}"`:"No projects yet"}
          subtitle={search?"Try a different search term":"Create your first project to get started"}
          action={!search?onAddProject:undefined}
          actionLabel="+ New Project"
        />
      ):(
        <>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))",gap:16,marginBottom:24}}>
            {paginated.map(p=>(
              <ProjectCard key={p.id} project={p} members={members} onClick={()=>onSelectProject(p)}/>
            ))}
          </div>

          {/* Pagination */}
          {totalPages>1&&(
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
              <span style={{color:th.textMuted,fontSize:13}}>
                Showing {(currentPage-1)*perPage+1}–{Math.min(currentPage*perPage,filtered.length)} of {filtered.length}
              </span>
              <div style={{display:"flex",alignItems:"center",gap:4}}>
                <button onClick={()=>setPage(p=>Math.max(1,p-1))} disabled={currentPage===1}
                  style={{height:32,padding:"0 12px",borderRadius:7,border:`1px solid ${th.border}`,background:"none",color:currentPage===1?th.textFaint:th.textPrimary,cursor:currentPage===1?"not-allowed":"pointer",fontSize:13,fontWeight:500}}>
                  ← Prev
                </button>
                {Array.from({length:totalPages},(_,i)=>i+1).map(n=>(
                  <button key={n} onClick={()=>setPage(n)}
                    style={{width:32,height:32,borderRadius:7,border:`1px solid ${n===currentPage?th.accent:th.border}`,background:n===currentPage?th.accent:"none",color:n===currentPage?"#fff":th.textPrimary,cursor:"pointer",fontSize:13,fontWeight:n===currentPage?600:400}}>
                    {n}
                  </button>
                ))}
                <button onClick={()=>setPage(p=>Math.min(totalPages,p+1))} disabled={currentPage===totalPages}
                  style={{height:32,padding:"0 12px",borderRadius:7,border:`1px solid ${th.border}`,background:"none",color:currentPage===totalPages?th.textFaint:th.textPrimary,cursor:currentPage===totalPages?"not-allowed":"pointer",fontSize:13,fontWeight:500}}>
                  Next →
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

// ─── PROJECT DASHBOARD (per-project stats + recent tasks) ─────────────────────
function ProjectDashboardView({project,members,onNavigateTasks,onAddTask,onGoToMembers,onGoToGantt}){
  const th=useTheme();
  const {isMobile,isTablet}=useBreakpoint();
  const isSmall=isMobile||isTablet;
  const allTasks=useMemo(()=>collectAll(project.tasks||[]),[project.tasks]);
  const total=allTasks.length;
  const completed=allTasks.filter(t=>t.status==="Done").length;
  const inProgress=allTasks.filter(t=>t.status==="In Progress").length;
  const today=new Date(); today.setHours(0,0,0,0);
  const overdue=allTasks.filter(t=>t.endDate&&new Date(t.endDate)<today&&t.status!=="Done").length;
  const pct=total?Math.round(allTasks.reduce((s,t)=>s+(t.progress||0),0)/total):0;
  const memberMap={}; members.forEach(m=>memberMap[m.id]=m);
  const projectMembers=members.filter(m=>(project.members||[]).includes(m.id));
  const [onboardingDismissed,setOnboardingDismissed]=useState(false);
  const showOnboarding=!onboardingDismissed&&total===0;

  const fmtDate=(s)=>{if(!s)return"";const d=new Date(s);return isNaN(d)?"":d.toLocaleDateString("en-US",{month:"short",day:"numeric"});};

  // Timeline calculations
  const validDate=(s)=>s&&!isNaN(new Date(s));
  const allDates=allTasks.filter(t=>validDate(t.startDate)).map(t=>new Date(t.startDate));
  const allEndDates=allTasks.filter(t=>validDate(t.endDate)).map(t=>new Date(t.endDate));
  const projStart=allDates.length?new Date(Math.min(...allDates)):null;
  const projEnd=allEndDates.length?new Date(Math.max(...allEndDates)):null;
  const timelinePct=projStart&&projEnd?(()=>{
    const total=projEnd-projStart; if(total<=0)return 100;
    return Math.min(100,Math.max(0,Math.round(((today-projStart)/total)*100)));
  })():null;
  const daysLeft=projEnd?Math.round((projEnd-today)/86400000):null;
  const isOverdueProject=daysLeft!==null&&daysLeft<0&&pct<100;

  // Member workload
  const memberWorkload=projectMembers.map(m=>{
    const tasks=allTasks.filter(t=>t.assigneeId===m.id);
    return{
      member:m,
      total:tasks.length,
      done:tasks.filter(t=>t.status==="Done").length,
      active:tasks.filter(t=>t.status==="In Progress").length,
      blocked:tasks.filter(t=>t.status==="Blocked").length,
    };
  }).filter(w=>w.total>0).sort((a,b)=>b.total-a.total);
  const maxWorkload=Math.max(1,...memberWorkload.map(w=>w.total));

  const recent=allTasks.slice().sort((a,b)=>new Date(b.updatedAt||0)-new Date(a.updatedAt||0)).slice(0,6);

  const STAT_ICONS={
    total:<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>,
    done:<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>,
    active:<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
    overdue:<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>,
  };

  const STATS=[
    {key:"total",  label:"Total",      value:total,      color:th.accent,   nav:{},                 pct:100},
    {key:"done",   label:"Completed",  value:completed,  color:"#22c55e",   nav:{filterS:"Done"},   pct:total?Math.round((completed/total)*100):0},
    {key:"active", label:"In Progress",value:inProgress, color:"#3b82f6",   nav:{filterS:"In Progress"}, pct:total?Math.round((inProgress/total)*100):0},
    {key:"overdue",label:"Overdue",    value:overdue,    color:"#ef4444",   nav:{filterOverdue:true},pct:total?Math.round((overdue/total)*100):0},
  ];

  return(
    <div style={{flex:1,overflowY:"auto",WebkitOverflowScrolling:"touch",minHeight:0,padding:"20px 24px",background:th.cardBg}}>

      {/* ── Onboarding panel — shown when project has no tasks yet ── */}
      {showOnboarding&&(
        <div style={{
          background:th.night?"linear-gradient(135deg,#1a1c30,#161825)":"linear-gradient(135deg,#f0f4ff,#faf5ff)",
          border:`1px solid ${th.accent}30`,
          borderRadius:16,padding:"24px 28px",marginBottom:24,
          position:"relative",overflow:"hidden",
          animation:"fadeIn .3s ease",
        }}>
          {/* Accent glow blob */}
          <div style={{position:"absolute",top:-40,right:-40,width:180,height:180,
            borderRadius:"50%",background:th.accent+"0a",pointerEvents:"none"}}/>

          {/* Dismiss */}
          <button onClick={()=>setOnboardingDismissed(true)}
            style={{position:"absolute",top:14,right:14,background:"none",border:"none",
              color:th.textFaint,cursor:"pointer",fontSize:16,lineHeight:1,padding:4}}
            className="btn-ghost">
            &#x2715;
          </button>

          {/* Header */}
          <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:20}}>
            <div style={{width:40,height:40,borderRadius:12,background:th.accent+"20",
              display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={th.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
              </svg>
            </div>
            <div>
              <div style={{fontSize:16,fontWeight:700,color:th.textPrimary,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>
                Get started with {project.name}
              </div>
              <div style={{fontSize:12,color:th.textMuted,marginTop:2}}>
                Complete these steps to set up your project
              </div>
            </div>
          </div>

          {/* Steps */}
          <div style={{display:"grid",gridTemplateColumns:isSmall?"1fr":"repeat(2,1fr)",gap:10}}>
            {[
              {
                num:1, done:false,
                icon:<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
                title:"Create your first task",
                desc:"Break your project into actionable tasks",
                cta:"Add Task",
                onClick:onAddTask,
                color:"#3b82f6",
              },
              {
                num:2, done:projectMembers.length>0,
                icon:<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
                title:"Invite team members",
                desc:"Collaborate with your team on this project",
                cta:"Add Members",
                onClick:onGoToMembers,
                color:"#8b5cf6",
              },
              {
                num:3, done:false,
                icon:<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="8" height="3" rx="1"/><rect x="8" y="10" width="10" height="3" rx="1"/><rect x="5" y="15" width="13" height="3" rx="1"/></svg>,
                title:"View the Gantt chart",
                desc:"Visualise your timeline once tasks are added",
                cta:"Open Gantt",
                onClick:onGoToGantt,
                color:"#10b981",
              },
              {
                num:4, done:false,
                icon:<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>,
                title:"Set up task groups",
                desc:"Organise tasks into logical sections",
                cta:"Manage Groups",
                onClick:()=>onNavigateTasks&&onNavigateTasks({}),
                color:"#f59e0b",
              },
            ].map(step=>(
              <div key={step.num}
                style={{
                  display:"flex",alignItems:"center",gap:12,
                  padding:"12px 14px",borderRadius:12,
                  background:step.done
                    ?(th.night?"rgba(34,197,94,0.08)":"#f0fdf4")
                    :(th.night?"rgba(255,255,255,0.04)":th.cardBg),
                  border:`1px solid ${step.done?"#22c55e30":th.border}`,
                  cursor:step.done?"default":"pointer",
                  transition:"all .15s",
                }}
                onClick={!step.done?step.onClick:undefined}
                className={step.done?"":"row-hover"}>
                {/* Step icon / checkmark */}
                <div style={{
                  width:34,height:34,borderRadius:10,flexShrink:0,
                  background:step.done?"#22c55e18":`${step.color}15`,
                  display:"flex",alignItems:"center",justifyContent:"center",
                  color:step.done?"#22c55e":step.color,
                }}>
                  {step.done
                    ?<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                    :step.icon
                  }
                </div>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontSize:13,fontWeight:600,
                    color:step.done?th.textMuted:th.textPrimary,
                    textDecoration:step.done?"line-through":"none",
                    marginBottom:2}}>
                    {step.title}
                  </div>
                  <div style={{fontSize:11,color:th.textFaint,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>
                    {step.desc}
                  </div>
                </div>
                {!step.done&&(
                  <span style={{
                    fontSize:10,fontWeight:600,padding:"3px 9px",borderRadius:20,flexShrink:0,
                    background:`${step.color}18`,color:step.color,
                    border:`1px solid ${step.color}30`,whiteSpace:"nowrap",
                  }}>
                    {step.cta}
                  </span>
                )}
              </div>
            ))}
          </div>

          {/* Progress */}
          <div style={{marginTop:16,display:"flex",alignItems:"center",gap:10}}>
            <div style={{flex:1,height:3,borderRadius:2,background:th.night?"rgba(255,255,255,0.08)":th.border,overflow:"hidden"}}>
              <div style={{
                width:`${projectMembers.length>0?25:0}%`,
                height:"100%",background:th.accent,borderRadius:2,transition:"width .4s"
              }}/>
            </div>
            <span style={{fontSize:11,color:th.textMuted,flexShrink:0}}>
              {projectMembers.length>0?1:0}/4 complete
            </span>
          </div>
        </div>
      )}
      <div style={{display:"grid",gridTemplateColumns:`repeat(${isSmall?2:4},1fr)`,gap:12,marginBottom:20}}>
        {STATS.map(s=>(
          <div key={s.key} onClick={()=>onNavigateTasks&&onNavigateTasks(s.nav)}
            className="stat-card"
            style={{background:th.night?"rgba(255,255,255,0.03)":th.panelBg||"#f8f9fc",
              border:`1px solid ${th.border}`,borderRadius:12,padding:"14px 16px",
              cursor:"pointer",userSelect:"none",transition:"all .15s",position:"relative",overflow:"hidden"}}>
            {/* Accent top bar */}
            <div style={{position:"absolute",top:0,left:0,right:0,height:3,borderRadius:"12px 12px 0 0",background:s.color,opacity:.7}}/>
            <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:10}}>
              <div style={{width:32,height:32,borderRadius:8,background:s.color+"15",
                display:"flex",alignItems:"center",justifyContent:"center",color:s.color}}>
                {STAT_ICONS[s.key]}
              </div>
              <span style={{fontSize:10,fontWeight:700,color:s.color,background:s.color+"15",
                padding:"2px 7px",borderRadius:10}}>{s.pct}%</span>
            </div>
            <div style={{fontSize:26,fontWeight:800,color:th.textPrimary,lineHeight:1,marginBottom:3,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>{s.value}</div>
            <div style={{fontSize:11,color:th.textMuted,fontWeight:500,marginBottom:10}}>{s.label}</div>
            {/* Proportion bar */}
            <div style={{height:3,borderRadius:2,background:th.border,overflow:"hidden"}}>
              <div style={{width:`${s.pct}%`,height:"100%",background:s.color,borderRadius:2,transition:"width .4s"}}/>
            </div>
          </div>
        ))}
      </div>

      {/* ── Timeline / Progress strip ── */}
      <div style={{background:th.night?"rgba(255,255,255,0.03)":th.panelBg||"#f8f9fc",
        border:`1px solid ${th.border}`,borderRadius:12,padding:"16px 20px",marginBottom:20}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:12,flexWrap:"wrap",gap:8}}>
          <span style={{fontWeight:600,fontSize:13,color:th.textPrimary,display:"flex",alignItems:"center",gap:6}}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={th.accent} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>
            Project Progress
          </span>
          <div style={{display:"flex",alignItems:"center",gap:12}}>
            <span style={{fontWeight:800,fontSize:18,color:th.accent,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>{pct}%</span>
            {daysLeft!==null&&(
              <span style={{fontSize:11,fontWeight:600,padding:"2px 9px",borderRadius:10,
                background:isOverdueProject?"#ef444418":daysLeft<=7?"#f9731618":"#22c55e18",
                color:isOverdueProject?"#ef4444":daysLeft<=7?"#f97316":"#22c55e"}}>
                {isOverdueProject?`${Math.abs(daysLeft)}d overdue`:daysLeft===0?"Due today":`${daysLeft}d left`}
              </span>
            )}
          </div>
        </div>
        {/* Progress bar */}
        <div style={{height:10,borderRadius:5,background:th.border,overflow:"hidden",marginBottom:projStart&&projEnd?8:0}}>
          <div style={{width:`${pct}%`,height:"100%",
            background:`linear-gradient(90deg,${th.accent},${th.accent}cc)`,
            borderRadius:5,transition:"width .4s"}}/>
        </div>
        {/* Timeline strip */}
        {projStart&&projEnd&&(
          <div style={{marginTop:4}}>
            <div style={{position:"relative",height:6,borderRadius:3,
              background:th.night?"rgba(255,255,255,0.06)":th.border,overflow:"hidden"}}>
              {/* Elapsed portion */}
              <div style={{position:"absolute",left:0,top:0,height:"100%",
                width:`${timelinePct}%`,
                background:isOverdueProject?"#ef4444":th.accent+"88",
                borderRadius:3,transition:"width .4s"}}/>
              {/* Today marker */}
              {timelinePct>=0&&timelinePct<=100&&(
                <div style={{position:"absolute",left:`${timelinePct}%`,top:-2,
                  width:3,height:10,background:isOverdueProject?"#ef4444":th.accent,
                  borderRadius:2,transform:"translateX(-50%)"}}/>
              )}
            </div>
            <div style={{display:"flex",justifyContent:"space-between",marginTop:5}}>
              <span style={{fontSize:10,color:th.textFaint}}>{fmtDate(projStart.toISOString().split("T")[0])}</span>
              <span style={{fontSize:10,color:isOverdueProject?"#ef4444":th.textFaint,fontWeight:isOverdueProject?600:400}}>
                {fmtDate(projEnd.toISOString().split("T")[0])}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* ── Two-column layout: member workload + recent tasks ── */}
      <div style={{display:"grid",gridTemplateColumns:isSmall?"1fr":"1fr 1fr",gap:16}}>

        {/* Member workload */}
        <div style={{background:th.night?"rgba(255,255,255,0.03)":th.panelBg||"#f8f9fc",
          border:`1px solid ${th.border}`,borderRadius:12,padding:"16px 18px"}}>
          <h3 style={{fontSize:13,fontWeight:600,color:th.textPrimary,margin:"0 0 14px",display:"flex",alignItems:"center",gap:6}}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={th.accent} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            Team Workload
          </h3>
          {memberWorkload.length===0?(
            <div style={{padding:"20px 0",textAlign:"center",color:th.textFaint,fontSize:12}}>No assigned tasks</div>
          ):memberWorkload.map(({member:m,total:mt,done,active,blocked})=>(
            <div key={m.id} style={{marginBottom:12}}>
              <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:5}}>
                <Avatar name={m.avatar} color={m.color} size={24}/>
                <span style={{flex:1,fontSize:12,fontWeight:500,color:th.textPrimary,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{m.name}</span>
                <span style={{fontSize:11,color:th.textMuted,flexShrink:0}}>{mt} task{mt!==1?"s":""}</span>
              </div>
              {/* Stacked bar */}
              <div style={{height:6,borderRadius:3,background:th.border,overflow:"hidden",display:"flex"}}>
                <div style={{width:`${(done/maxWorkload)*100}%`,background:"#22c55e",transition:"width .3s"}}/>
                <div style={{width:`${(active/maxWorkload)*100}%`,background:"#3b82f6",transition:"width .3s"}}/>
                <div style={{width:`${(blocked/maxWorkload)*100}%`,background:"#ef4444",transition:"width .3s"}}/>
              </div>
              <div style={{display:"flex",gap:8,marginTop:3}}>
                {done>0&&<span style={{fontSize:9,color:"#22c55e"}}>{done} done</span>}
                {active>0&&<span style={{fontSize:9,color:"#3b82f6"}}>{active} active</span>}
                {blocked>0&&<span style={{fontSize:9,color:"#ef4444"}}>{blocked} blocked</span>}
              </div>
            </div>
          ))}
        </div>

        {/* Recent tasks */}
        <div style={{background:th.night?"rgba(255,255,255,0.03)":th.panelBg||"#f8f9fc",
          border:`1px solid ${th.border}`,borderRadius:12,padding:"16px 18px"}}>
          <h3 style={{fontSize:13,fontWeight:600,color:th.textPrimary,margin:"0 0 14px",display:"flex",alignItems:"center",gap:6}}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={th.accent} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>
            Recent Tasks
          </h3>
          {recent.length===0?(
            <EmptyState type="tasks" title="No tasks yet" subtitle="Add tasks to start tracking" compact/>
          ):recent.map((t,i)=>{
            const m=memberMap[t.assigneeId];
            const sc=COLORS_S[t.status]||"#9ca3af";
            const prioColor={"Urgent":"#ef4444","High":"#f97316","Normal":"#3b82f6","Low":"#9ca3af"}[t.priority]||"#9ca3af";
            const isDone=t.status==="Done";
            const isTaskOverdue=t.endDate&&new Date(t.endDate)<today&&!isDone;
            return(
              <div key={t.id+i}
                style={{display:"flex",alignItems:"center",gap:8,
                  padding:"7px 0",
                  borderBottom:i<recent.length-1?`1px solid ${th.night?"rgba(255,255,255,0.05)":"rgba(0,0,0,0.05)"}`:undefined}}>
                <div style={{width:3,height:32,borderRadius:2,background:sc,flexShrink:0}}/>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontSize:12,fontWeight:500,color:isDone?th.textFaint:th.textPrimary,
                    textDecoration:isDone?"line-through":"none",
                    overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",marginBottom:2}}>{t.name}</div>
                  <div style={{display:"flex",alignItems:"center",gap:5,flexWrap:"wrap"}}>
                    <span style={{fontSize:9,fontWeight:600,padding:"1px 5px",borderRadius:8,
                      background:sc+"18",color:sc}}>{t.status}</span>
                    {t.endDate&&(
                      <span style={{fontSize:9,color:isTaskOverdue?"#ef4444":th.textFaint,fontWeight:isTaskOverdue?600:400}}>
                        {isTaskOverdue?"⚠ ":""}{fmtDate(t.endDate)}
                      </span>
                    )}
                  </div>
                </div>
                <div style={{display:"flex",alignItems:"center",gap:5,flexShrink:0}}>
                  <div style={{width:6,height:6,borderRadius:"50%",background:prioColor}}/>
                  {m&&<Avatar name={m.avatar} color={m.color} size={20}/>}
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}

// ─── TAB ICONS ────────────────────────────────────────────────────────────────
const TAB_ICONS = {
  "project-dashboard": (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
    </svg>
  ),
  tasks: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/>
      <line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>
    </svg>
  ),
  gantt: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="5" width="8" height="3" rx="1"/><rect x="8" y="10" width="10" height="3" rx="1"/><rect x="5" y="15" width="13" height="3" rx="1"/>
    </svg>
  ),
  split: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="2"/><line x1="12" y1="3" x2="12" y2="21"/>
    </svg>
  ),
  members: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
      <path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
    </svg>
  ),
  groups: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>
    </svg>
  ),
  types: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/>
    </svg>
  ),
};

// ─── PROJECT HEADER + TAB BAR ─────────────────────────────────────────────────
function ProjectHeader({project,members,activePage,setActivePage,onBack,onEdit,onDelete,onManageGroups,onManageTypes,onAddTask,csvHandlers}){
  const th=useTheme();
  const {isMobile,isTablet}=useBreakpoint();
  const isSmall=isMobile||isTablet;
  const [moreOpen,setMoreOpen]=useState(false);
  const moreRef=useRef(null);
  const headerRowRef=useRef(null);
  const [headerNarrow,setHeaderNarrow]=useState(false);
  useEffect(()=>{
    const el=headerRowRef.current; if(!el)return;
    const ro=new ResizeObserver(([e])=>setHeaderNarrow(e.contentRect.width<780));
    ro.observe(el); return()=>ro.disconnect();
  },[]);
  const hideMeta=isSmall||headerNarrow;
  useEffect(()=>{
    if(!moreOpen)return;
    const h=(e)=>{if(moreRef.current&&!moreRef.current.contains(e.target))setMoreOpen(false);};
    document.addEventListener("mousedown",h);return()=>document.removeEventListener("mousedown",h);
  },[moreOpen]);

  const allTasks=useMemo(()=>collectAll(project.tasks||[]),[project.tasks]);
  const done=allTasks.filter(t=>t.status==="Done").length;
  const total=allTasks.length;
  const pct=total?Math.round(allTasks.reduce((s,t)=>s+(t.progress||0),0)/total):0;
  const validDate=(s)=>s&&typeof s==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!isNaN(new Date(s));
  const dates=allTasks.filter(t=>validDate(t.startDate)).map(t=>t.startDate).sort();
  const endDates=allTasks.filter(t=>validDate(t.endDate)).map(t=>t.endDate).sort();
  const startD=dates[0],endD=endDates[endDates.length-1];
  const fmtDate=(s)=>{if(!s)return"";const d=new Date(s);return isNaN(d)?"":d.toLocaleDateString("en-US",{month:"short",day:"numeric",year:"2-digit"});};
  const memberCount=(project.members||[]).length;
  const statusColors={Active:"#22c55e",Planning:"#f59e0b",Completed:"#3b82f6",Paused:"#9ca3af"};
  const projStatus=project.status||"Active";
  const statusColor=statusColors[projStatus]||"#9ca3af";

  const TABS=[
    {id:"project-dashboard",label:"Dashboard"},
    {id:"tasks",label:"Tasks"},
    {id:"gantt",label:"Gantt"},
    {id:"split",label:"Split"},
    {id:"members",label:"Members"},
    {id:"groups",label:"Groups"},
    {id:"types",label:"Types"},
    {id:"holidays",label:"Holidays"},
  ];

  // Compute badge counts for tabs
  const allTabTasks=useMemo(()=>collectAll(project.tasks||[]),[project.tasks]);
  const todayTab=new Date(); todayTab.setHours(0,0,0,0);
  const overdueCount=allTabTasks.filter(t=>t.endDate&&new Date(t.endDate)<todayTab&&t.status!=="Done").length;
  const TAB_BADGES={
    tasks: allTabTasks.length>0?allTabTasks.length:null,
    members: memberCount>0?memberCount:null,
  };
  const TAB_ALERTS={
    tasks: overdueCount>0?overdueCount:null,
  };

  const BtnRow=({icon,label,onClick,isImport,onChange,color})=>(
    isImport
      ?<label style={{display:"flex",alignItems:"center",gap:9,padding:"8px 14px",fontSize:12,
          color:color||th.textPrimary,cursor:"pointer",width:"100%",boxSizing:"border-box",borderRadius:7}}
          className="row-hover">
          <span style={{color:color||th.textMuted,display:"flex",flexShrink:0}}>{icon}</span>{label}
          <input type="file" accept=".csv" style={{display:"none"}} onChange={(e)=>{onChange(e);setMoreOpen(false);}}/>
        </label>
      :<button onClick={()=>{onClick();setMoreOpen(false);}}
          style={{display:"flex",alignItems:"center",gap:9,padding:"8px 14px",fontSize:12,
            color:color||th.textPrimary,background:"none",border:"none",cursor:"pointer",
            width:"100%",textAlign:"left",borderRadius:7}}
          className="row-hover">
          <span style={{color:color||th.textMuted,display:"flex",flexShrink:0}}>{icon}</span>{label}
        </button>
  );

  return(
    <div style={{flexShrink:0,background:th.rootBg,borderBottom:`1px solid ${th.border}`}}>

      {/* ── Row 1: breadcrumb + project info + actions ── */}
      <div ref={headerRowRef} style={{display:"flex",alignItems:"center",gap:10,padding:"10px 20px",minWidth:0,overflow:"visible"}}>

        {/* Back breadcrumb */}
        <button onClick={onBack}
          style={{display:"flex",alignItems:"center",gap:4,background:"none",border:"none",
            color:th.textMuted,cursor:"pointer",fontSize:12,padding:"4px 6px",
            borderRadius:6,flexShrink:0,whiteSpace:"nowrap"}}
          className="btn-ghost">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
          Projects
        </button>

        <span style={{color:th.border,fontSize:14,flexShrink:0}}>/</span>

        {/* Project colour dot + name */}
        <div style={{display:"flex",alignItems:"center",gap:7,flex:1,minWidth:0}}>
          <span style={{width:10,height:10,borderRadius:"50%",background:project.color||th.accent,flexShrink:0,display:"inline-block"}}/>
          <span style={{fontSize:15,fontWeight:700,color:th.textPrimary,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{project.name}</span>
          <span style={{background:statusColor+"18",color:statusColor,fontSize:10,padding:"2px 8px",
            borderRadius:20,flexShrink:0,fontWeight:600,border:`1px solid ${statusColor}30`,
            display:hideMeta?"none":"inline-flex",alignItems:"center"}}>
            {projStatus}
          </span>
        </div>

        {/* Meta: dates + progress — hidden when narrow */}
        {!hideMeta&&(
          <div style={{display:"flex",alignItems:"center",gap:14,flexShrink:0}}>
            {startD&&endD&&(
              <span style={{color:th.textMuted,fontSize:11,display:"flex",alignItems:"center",gap:4,whiteSpace:"nowrap"}}>
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                {fmtDate(startD)} – {fmtDate(endD)}
              </span>
            )}
            <span style={{color:th.textMuted,fontSize:11,display:"flex",alignItems:"center",gap:6,whiteSpace:"nowrap"}}>
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
              {memberCount}
            </span>
            <div style={{display:"flex",alignItems:"center",gap:6}}>
              <div style={{width:80,height:4,borderRadius:2,background:th.border,overflow:"hidden"}}>
                <div style={{width:`${pct}%`,height:"100%",background:project.color||th.accent,borderRadius:2,transition:"width .3s"}}/>
              </div>
              <span style={{fontSize:11,fontWeight:600,color:th.textPrimary,minWidth:28}}>{pct}%</span>
            </div>
          </div>
        )}

        {/* Actions */}
        <div style={{display:"flex",gap:5,alignItems:"center",flexShrink:0}}>
          <button onClick={onEdit}
            style={{display:"flex",alignItems:"center",gap:4,padding:"5px 10px",borderRadius:7,
              border:`1px solid ${th.border}`,background:"none",color:th.textMuted,
              cursor:"pointer",fontSize:11,fontWeight:500,whiteSpace:"nowrap"}}
            className="btn-ghost">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            {!isMobile&&"Edit"}
          </button>
          <button onClick={onDelete}
            style={{display:"flex",alignItems:"center",gap:4,padding:"5px 10px",borderRadius:7,
              border:"1px solid #fecaca",background:"none",color:"#ef4444",
              cursor:"pointer",fontSize:11,fontWeight:500,whiteSpace:"nowrap"}}>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
            {!isMobile&&"Delete"}
          </button>

          {/* ⋯ More — CSV import/export */}
          {csvHandlers&&(
            <div ref={moreRef} style={{position:"relative"}}>
              <button onClick={()=>setMoreOpen(v=>!v)}
                style={{display:"flex",alignItems:"center",gap:4,padding:"5px 10px",borderRadius:7,
                  border:`1px solid ${moreOpen?th.accent:th.border}`,
                  background:moreOpen?th.accent+"12":"none",
                  color:moreOpen?th.accent:th.textMuted,
                  cursor:"pointer",fontSize:11,fontWeight:500,whiteSpace:"nowrap",
                  transition:"all .15s"}}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                </svg>
                {!isMobile&&"CSV"}
              </button>
              {moreOpen&&(
                <div style={{position:"absolute",right:0,top:"calc(100% + 6px)",
                  zIndex:9000,width:220,
                  background:th.cardBg,border:`1px solid ${th.border}`,
                  borderRadius:12,boxShadow:"0 8px 30px rgba(0,0,0,.12)",
                  padding:"6px",animation:"fadeIn .12s ease",
                  overflow:"hidden"}}>

                  {/* Tasks section */}
                  <div style={{padding:"4px 10px 3px",fontSize:9,fontWeight:700,color:"#4f6ee8",textTransform:"uppercase",letterSpacing:.7}}>Tasks</div>
                  <BtnRow isImport icon={<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>} label="Import Tasks" onChange={csvHandlers.importTasks}/>
                  <BtnRow icon={<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>} label="Export Tasks" onClick={csvHandlers.exportTasks}/>
                  <BtnRow icon={<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>} label="Tasks Template" onClick={csvHandlers.templateTasks}/>

                  <div style={{height:1,background:th.border,margin:"5px 8px"}}/>

                  {/* Members section */}
                  <div style={{padding:"4px 10px 3px",fontSize:9,fontWeight:700,color:"#8b5cf6",textTransform:"uppercase",letterSpacing:.7}}>Members</div>
                  <BtnRow isImport icon={<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>} label="Import Members" onChange={csvHandlers.importMembers}/>
                  <BtnRow icon={<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>} label="Export Members" onClick={csvHandlers.exportMembers}/>
                  <BtnRow icon={<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>} label="Members Template" onClick={csvHandlers.templateMembers}/>

                  <div style={{height:1,background:th.border,margin:"5px 8px"}}/>

                  {/* Holidays section */}
                  <div style={{padding:"4px 10px 3px",fontSize:9,fontWeight:700,color:"#f59e0b",textTransform:"uppercase",letterSpacing:.7}}>Holidays</div>
                  <BtnRow isImport icon={<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>} label="Import Holidays" onChange={csvHandlers.importHolidays}/>
                  <BtnRow icon={<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>} label="Export Holidays" onClick={csvHandlers.exportHolidays}/>
                  <BtnRow icon={<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>} label="Holidays Template" onClick={csvHandlers.templateHolidays}/>
                </div>
              )}
            </div>
          )}

          {!hideMeta&&(
            <button onClick={onAddTask}
              style={{display:"flex",alignItems:"center",gap:5,padding:"5px 14px",borderRadius:20,
                border:"none",background:th.accent,color:"#fff",cursor:"pointer",
                fontSize:12,fontWeight:600,whiteSpace:"nowrap",marginLeft:4}}>
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              Add Task
            </button>
          )}
        </div>
      </div>

      {/* ── Row 2: Tab bar — desktop only ── */}
      {!isSmall&&(
        <div style={{display:"flex",alignItems:"center",padding:"0 12px 0 16px",gap:0,borderTop:`1px solid ${th.border}22`}}>
          <div className="tab-scroll-row" style={{display:"flex",alignItems:"center",flex:1,minWidth:0,
            overflowX:"auto",WebkitOverflowScrolling:"touch",scrollbarWidth:"none",msOverflowStyle:"none"}}>
            {TABS.map(tab=>{
              const active=activePage===tab.id;
              const icon=TAB_ICONS[tab.id];
              const badge=TAB_BADGES[tab.id];
              const alert=TAB_ALERTS[tab.id];
              return(
                <button key={tab.id} onClick={()=>setActivePage(tab.id)}
                  style={{
                    display:"inline-flex",alignItems:"center",gap:5,
                    padding:"10px 12px",
                    border:"none",
                    borderBottom:active?`2px solid ${th.accent}`:"2px solid transparent",
                    borderTop:"2px solid transparent",
                    background:"none",
                    cursor:"pointer",
                    fontSize:12,
                    fontWeight:active?600:400,
                    color:active?th.accent:th.textMuted,
                    whiteSpace:"nowrap",
                    flexShrink:0,
                    transition:"color .12s, border-color .12s",
                    marginBottom:-1,
                  }}>
                  <span style={{display:"flex",alignItems:"center",opacity:active?1:0.6}}>
                    {icon}
                  </span>
                  {tab.label}
                  {alert&&(
                    <span style={{
                      fontSize:9,fontWeight:700,padding:"1px 5px",borderRadius:10,
                      background:"#ef4444",color:"#fff",marginLeft:2,
                    }}>{alert}</span>
                  )}
                  {badge&&!alert&&(
                    <span style={{
                      fontSize:9,fontWeight:600,padding:"1px 5px",borderRadius:10,
                      background:active?th.accent+"25":th.night?"rgba(255,255,255,0.1)":th.border,
                      color:active?th.accent:th.textFaint,marginLeft:2,
                    }}>{badge}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── ROOT APP ─────────────────────────────────────────────────────────────────
// ─── TOAST CONTAINER ─────────────────────────────────────────────────────────
function ToastContainer({toasts}){
  const ICONS={success:(
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
  ),error:(
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
  ),info:(
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
  ),delete:(
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>
  )};
  const COLORS={success:"#22c55e",error:"#ef4444",info:"#3b82f6",delete:"#f97316"};
  return(
    <div style={{position:"fixed",top:20,right:20,zIndex:99999,display:"flex",flexDirection:"column",gap:8,pointerEvents:"none"}}>
      {toasts.map(t=>(
        <div key={t.id} style={{
          display:"flex",alignItems:"center",gap:9,
          padding:"10px 16px",borderRadius:10,
          background:COLORS[t.type]||COLORS.success,
          color:"#fff",
          fontSize:13,fontWeight:500,
          boxShadow:"0 4px 20px rgba(0,0,0,.18)",
          animation:"slideInRight .2s cubic-bezier(.4,0,.2,1)",
          pointerEvents:"auto",
          maxWidth:320,
        }}>
          <span style={{flexShrink:0,display:"flex"}}>{ICONS[t.type]||ICONS.success}</span>
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}

// ─── COMMAND PALETTE ─────────────────────────────────────────────────────────
function CommandPalette({projects,members,onClose,onSelectProject,onAddProject,onAddTask,activeProject,navPage}){
  const th=useTheme();
  const [query,setQuery]=useState("");
  const inputRef=useRef(null);
  useEffect(()=>{inputRef.current?.focus();},[]);

  const allTasks=useMemo(()=>
    projects.flatMap(p=>collectAll(p.tasks||[]).map(t=>({...t,_project:p})))
  ,[projects]);

  const q=query.toLowerCase().trim();

  // Actions
  const ACTIONS=[
    {id:"new-task",label:"New Task",icon:"✚",desc:"Create a task in current project",show:!!activeProject,action:()=>{onAddTask();onClose();}},
    {id:"new-project",label:"New Project",icon:"📁",desc:"Create a new project",show:true,action:()=>{onAddProject();onClose();}},
    {id:"go-dashboard",label:"Go to Dashboard",icon:"⊞",desc:"Main dashboard",show:true,action:()=>{onSelectProject(null,"dashboard");onClose();}},
    {id:"go-projects",label:"Go to Projects",icon:"⊟",desc:"Projects list",show:true,action:()=>{onSelectProject(null,"projects");onClose();}},
  ].filter(a=>a.show&&(!q||a.label.toLowerCase().includes(q)||a.desc.toLowerCase().includes(q)));

  // Projects
  const matchProjects=q?projects.filter(p=>p.name.toLowerCase().includes(q)):projects.slice(0,5);

  // Tasks
  const matchTasks=q?allTasks.filter(t=>t.name.toLowerCase().includes(q)).slice(0,6):[];

  // All results grouped
  const sections=[
    ACTIONS.length&&{title:"Actions",items:ACTIONS.map(a=>({type:"action",...a}))},
    matchProjects.length&&{title:"Projects",items:matchProjects.map(p=>({type:"project",id:p.id,label:p.name,desc:`${collectAll(p.tasks||[]).length} tasks`,color:p.color,action:()=>{onSelectProject(p);onClose();}}))},
    matchTasks.length&&{title:"Tasks",items:matchTasks.map(t=>({type:"task",id:t.id,label:t.name,desc:t._project.name,color:COLORS_S[t.status],status:t.status,action:()=>{onSelectProject(t._project);onClose();}}))},
  ].filter(Boolean);

  const allItems=sections.flatMap(s=>s.items);
  const [sel,setSel]=useState(0);
  useEffect(()=>setSel(0),[query]);

  const handleKey=(e)=>{
    if(e.key==="ArrowDown"){e.preventDefault();setSel(s=>Math.min(s+1,allItems.length-1));}
    if(e.key==="ArrowUp"){e.preventDefault();setSel(s=>Math.max(s-1,0));}
    if(e.key==="Enter"&&allItems[sel]){allItems[sel].action();}
    if(e.key==="Escape"){onClose();}
  };

  let itemIdx=0;
  return(
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.5)",zIndex:99999,display:"flex",alignItems:"flex-start",justifyContent:"center",padding:"15vh 16px 0"}}
      onClick={onClose}>
      <div style={{width:"100%",maxWidth:560,background:th.cardBg,borderRadius:14,
        boxShadow:"0 24px 80px rgba(0,0,0,.3)",overflow:"hidden",animation:"fadeIn .12s ease"}}
        onClick={e=>e.stopPropagation()}>
        {/* Search input */}
        <div style={{display:"flex",alignItems:"center",gap:10,padding:"14px 16px",borderBottom:`1px solid ${th.border}`}}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={th.textMuted} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input ref={inputRef} value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={handleKey}
            placeholder="Search tasks, projects, or type a command…"
            style={{flex:1,background:"none",border:"none",outline:"none",fontSize:15,color:th.textPrimary,fontFamily:"inherit"}}/>
          <kbd style={{fontSize:10,padding:"2px 6px",borderRadius:5,background:th.border,color:th.textMuted,fontFamily:"inherit"}}>ESC</kbd>
        </div>
        {/* Results */}
        <div style={{maxHeight:360,overflowY:"auto"}}>
          {sections.length===0?(
            <div style={{padding:"32px 16px",textAlign:"center",color:th.textMuted,fontSize:13}}>No results for "{query}"</div>
          ):sections.map(sec=>(
            <div key={sec.title}>
              <div style={{padding:"8px 16px 4px",fontSize:9,fontWeight:700,color:th.textFaint,textTransform:"uppercase",letterSpacing:.8}}>{sec.title}</div>
              {sec.items.map(item=>{
                const isSelected=itemIdx===sel;
                const myIdx=itemIdx++;
                return(
                  <div key={item.id} onClick={item.action}
                    onMouseEnter={()=>setSel(myIdx)}
                    style={{display:"flex",alignItems:"center",gap:10,padding:"9px 16px",cursor:"pointer",
                      background:isSelected?(th.night?"rgba(255,255,255,0.08)":th.accent+"0f"):"transparent",
                      transition:"background .08s"}}>
                    {item.type==="project"?(
                      <div style={{width:28,height:28,borderRadius:7,background:item.color||th.accent,flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center"}}>
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
                      </div>
                    ):item.type==="task"?(
                      <div style={{width:28,height:28,borderRadius:7,background:(item.color||"#9ca3af")+"20",flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center"}}>
                        <div style={{width:8,height:8,borderRadius:"50%",background:item.color||"#9ca3af"}}/>
                      </div>
                    ):(
                      <div style={{width:28,height:28,borderRadius:7,background:th.accent+"15",flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,color:th.accent}}>{item.icon}</div>
                    )}
                    <div style={{flex:1,minWidth:0}}>
                      <div style={{fontSize:13,fontWeight:500,color:isSelected?th.accent:th.textPrimary,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{item.label}</div>
                      {item.desc&&<div style={{fontSize:11,color:th.textMuted,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{item.desc}</div>}
                    </div>
                    {isSelected&&<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={th.accent} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
        {/* Footer */}
        <div style={{padding:"8px 16px",borderTop:`1px solid ${th.border}`,display:"flex",gap:12,alignItems:"center"}}>
          {[["↑↓","Navigate"],["↵","Select"],["ESC","Close"]].map(([k,l])=>(
            <span key={k} style={{display:"flex",alignItems:"center",gap:4,fontSize:11,color:th.textFaint}}>
              <kbd style={{padding:"1px 5px",borderRadius:4,background:th.border,fontSize:10,color:th.textMuted,fontFamily:"inherit"}}>{k}</kbd>{l}
            </span>
          ))}
          <span style={{marginLeft:"auto",fontSize:11,color:th.textFaint}}>⌘K to toggle</span>
        </div>
      </div>
    </div>
  );
}

// ─── SHORTCUTS HELP OVERLAY ───────────────────────────────────────────────────
function ShortcutsHelp({onClose}){
  const th=useTheme();
  const GROUPS=[
    {title:"Navigation",shortcuts:[
      ["⌘K","Open command palette"],
      ["1","Go to Dashboard"],
      ["2","Go to Projects"],
      ["← →","Switch project tabs"],
    ]},
    {title:"Actions",shortcuts:[
      ["N","New task (in project)"],
      ["P","New project"],
      ["?","Show this help"],
      ["Esc","Close modal / palette"],
    ]},
    {title:"View",shortcuts:[
      ["⌘ +","Zoom in"],
      ["⌘ −","Zoom out"],
    ]},
  ];
  return(
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.5)",zIndex:99999,display:"flex",alignItems:"center",justifyContent:"center",padding:16}}
      onClick={onClose}>
      <div style={{background:th.cardBg,borderRadius:14,boxShadow:"0 24px 80px rgba(0,0,0,.3)",
        padding:"24px",width:"100%",maxWidth:440,animation:"fadeIn .12s ease"}}
        onClick={e=>e.stopPropagation()}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:20}}>
          <div>
            <div style={{fontSize:16,fontWeight:700,color:th.textPrimary}}>Keyboard Shortcuts</div>
            <div style={{fontSize:12,color:th.textMuted,marginTop:2}}>Press ? anytime to show this</div>
          </div>
          <button onClick={onClose}
            style={{width:28,height:28,borderRadius:7,border:`1px solid ${th.border}`,background:"none",
              color:th.textMuted,cursor:"pointer",fontSize:15,display:"flex",alignItems:"center",justifyContent:"center"}}>✕</button>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:20}}>
          {GROUPS.map(g=>(
            <div key={g.title}>
              <div style={{fontSize:10,fontWeight:700,color:th.textFaint,textTransform:"uppercase",letterSpacing:.8,marginBottom:10}}>{g.title}</div>
              <div style={{display:"flex",flexDirection:"column",gap:7}}>
                {g.shortcuts.map(([key,label])=>(
                  <div key={key} style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:8}}>
                    <span style={{fontSize:11,color:th.textMuted}}>{label}</span>
                    <kbd style={{fontSize:10,padding:"2px 7px",borderRadius:5,
                      background:th.night?"rgba(255,255,255,0.08)":th.border,
                      color:th.textPrimary,border:`1px solid ${th.border}`,
                      fontFamily:"inherit",whiteSpace:"nowrap",flexShrink:0}}>{key}</kbd>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function App(){
  const [toasts,setToasts]=useState([]);
  const showToast=useCallback((message,type="success")=>{
    const id=Date.now()+Math.random();
    setToasts(prev=>[...prev,{id,message,type}]);
    setTimeout(()=>setToasts(prev=>prev.filter(t=>t.id!==id)),2800);
  },[]);
  const [projects,setProjects]=useState([SEED_PROJECT,SEED_PROJECT2,SEED_PROJECT3,SEED_PROJECT4,SEED_PROJECT5]);
  const [members,setMembers]=useState(SEED_MEMBERS);
  // Navigation state
  const [navPage,setNavPage]=useState("dashboard"); // "dashboard" | "projects" | "project"
  const [activeProject,setActiveProject]=useState(null);
  const [activePage,setActivePage]=useState("project-dashboard");
  // Modals
  const [showAddProject,setShowAddProject]=useState(false);
  const [editProjectData,setEditProjectData]=useState(null);
  const [showManageGroups,setShowManageGroups]=useState(false);
  const [showManageTypes,setShowManageTypes]=useState(false);
  const [showAddTask,setShowAddTask]=useState(false);
  const [showCmdPalette,setShowCmdPalette]=useState(false);
  const [showShortcuts,setShowShortcuts]=useState(false);
  const [navCollapsed,setNavCollapsed]=useState(true);
  const [iconMode,setIconMode]=useState(false);
  const [projectModal,setProjectModal]=useState(null);
  const [taskFilter,setTaskFilter]=useState(null); // {filterS, filterOverdue} passed to TaskListView on mount
  const [night,setNight]=useState(false);
  const [zoom,setZoom]=useState(100);
  const th=night?DARK:LIGHT;
  const {isMobile,isTablet}=useBreakpoint();
  const isSmall=isMobile||isTablet;

  useEffect(()=>{if(isSmall)setNavCollapsed(true);},[isSmall]);

  const updateProject=useCallback((updated)=>{
    setProjects(p=>p.map(x=>x.id===updated.id?updated:x));
    if(activeProject?.id===updated.id)setActiveProject(updated);
  },[activeProject]);

  const addProject=(p)=>{setProjects(prev=>[...prev,p]);setActiveProject(p);setNavPage("project");setActivePage("project-dashboard");setTaskFilter(null);showToast(`Project "${p.name}" created`,"success");};

  useEffect(()=>{
    if(activeProject){const fresh=projects.find(p=>p.id===activeProject.id);if(fresh&&fresh!==activeProject)setActiveProject(fresh);}
  },[projects]);

  useEffect(()=>{
    // Set page title and favicon
    document.title="GanttFlow";
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
      <rect width="32" height="32" rx="8" fill="#4f6ee8"/>
      <rect x="5" y="9" width="10" height="3" rx="1.5" fill="white" opacity="0.9"/>
      <rect x="10" y="15" width="13" height="3" rx="1.5" fill="white" opacity="0.9"/>
      <rect x="7" y="21" width="16" height="3" rx="1.5" fill="white" opacity="0.9"/>
    </svg>`;
    const url="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg);
    let link=document.querySelector("link[rel~='icon']");
    if(!link){link=document.createElement("link");link.rel="icon";document.head.appendChild(link);}
    link.href=url;
  },[]);

  useEffect(()=>{
    const onKey=(e)=>{
      const tag=document.activeElement?.tagName;
      const inInput=tag==="INPUT"||tag==="TEXTAREA"||tag==="SELECT"||document.activeElement?.isContentEditable;

      // Always-on shortcuts
      if((e.ctrlKey||e.metaKey)&&(e.key==="="||e.key==="+")){e.preventDefault();setZoom(z=>Math.min(150,z+10));return;}
      if((e.ctrlKey||e.metaKey)&&e.key==="-"){e.preventDefault();setZoom(z=>Math.max(75,z-10));return;}

      // ⌘K / Ctrl+K — command palette
      if((e.ctrlKey||e.metaKey)&&e.key==="k"){e.preventDefault();setShowShortcuts(false);setShowCmdPalette(v=>!v);return;}

      // Escape — close modals / palette
      if(e.key==="Escape"){
        if(showCmdPalette){setShowCmdPalette(false);return;}
        if(showShortcuts){setShowShortcuts(false);return;}
        return;
      }

      // ? — shortcuts help (not in input)
      if(!inInput&&e.key==="?"){setShowShortcuts(v=>!v);return;}

      // Skip remaining shortcuts when typing in inputs or modal is open
      if(inInput||projectModal)return;

      // N — new task (when in project view)
      if(e.key==="n"&&navPage==="project"&&activeProject){
        e.preventDefault();
        setShowShortcuts(false);
        setShowAddTask(true);
        return;
      }
      // P — new project
      if(e.key==="p"&&!e.ctrlKey&&!e.metaKey){
        e.preventDefault();
        setShowShortcuts(false);
        setShowAddProject(true);
        return;
      }
      // Go to Dashboard / Projects
      if(e.key==="1"){setShowShortcuts(false);setNavPage("dashboard");setActiveProject(null);return;}
      if(e.key==="2"){setShowShortcuts(false);setNavPage("projects");setActiveProject(null);return;}
      // Tab navigation within project
      if(navPage==="project"&&activeProject){
        const PAGES=["project-dashboard","tasks","gantt","split","members"];
        const idx=PAGES.indexOf(activePage);
        if(e.key==="ArrowRight"&&!e.shiftKey&&idx<PAGES.length-1){e.preventDefault();setShowShortcuts(false);setActivePage(PAGES[idx+1]);return;}
        if(e.key==="ArrowLeft"&&!e.shiftKey&&idx>0){e.preventDefault();setShowShortcuts(false);setActivePage(PAGES[idx-1]);return;}
      }
    };
    window.addEventListener("keydown",onKey);
    return()=>window.removeEventListener("keydown",onKey);
  },[navPage,activePage,activeProject,projectModal,showCmdPalette,showShortcuts]);

  const selectProject=(p)=>{setActiveProject(p);setNavPage("project");setActivePage("project-dashboard");};
  const deleteProject=(id)=>{
    const p=projects.find(x=>x.id===id);
    setProjects(prev=>prev.filter(p=>p.id!==id));
    setNavPage("projects");setActiveProject(null);
    showToast(`Project "${p?.name||"Project"}" deleted`,"delete");
  };

  // ── CSV import/export handlers for active project ──
  const csvParseCsvRows=(text)=>{
    const clean=text.replace(/^\ufeff/,"");
    const lines=clean.split(/\r?\n/).filter(Boolean);
    if(lines.length<2)return{headers:[],rows:[]};
    const headers=lines[0].split(",").map(h=>h.trim().toLowerCase().replace(/^"|"$/g,""));
    const parseRow=(line)=>{const cols=[];let cur="",inQ=false;for(let i=0;i<line.length;i++){const c=line[i];if(c==='"'){inQ=!inQ;}else if(c===","&&!inQ){cols.push(cur.trim());cur="";}else cur+=c;}cols.push(cur.trim());return cols;};
    const get=(cols,i)=>i>=0?(cols[i]||"").replace(/^"|"$/g,"").trim():"";
    const rows=lines.slice(1).map(line=>{const cols=parseRow(line);const obj={};headers.forEach((h,i)=>obj[h]=get(cols,i));return obj;}).filter(r=>Object.values(r).some(v=>v));
    return{headers,rows};
  };
  const csvHandleExportTasks=(p)=>{downloadCSV(`${(p||activeProject).name.replace(/\s+/g,"-")}-tasks.csv`,tasksToCSV((p||activeProject).tasks||[],members));};
  const csvHandleExportMembers=(p)=>{if(members?.length)downloadCSV(`${(p||activeProject).name.replace(/\s+/g,"-")}-members.csv`,membersToCSV(members));};
  const csvHandleTemplateTasks=()=>downloadCSV("tasks-template.csv",CSV_TEMPLATE_TASKS);
  const csvHandleTemplateMembers=()=>downloadCSV("members-template.csv",CSV_TEMPLATE_MEMBERS);
  const csvHandleExportHolidays=(p)=>{const proj=p||activeProject;const hols=proj.holidays?.dates||[];if(hols.length)downloadCSV(`${proj.name.replace(/\s+/g,"-")}-holidays.csv`,holidaysToCSV(hols));};
  const csvHandleTemplateHolidays=()=>downloadCSV("holidays-template.csv",CSV_TEMPLATE_HOLIDAYS);
  const csvHandleImportHolidays=(p,e)=>{
    const proj=p||activeProject;
    const file=e.target.files?.[0];
    if(!file)return;
    const reader=new FileReader();
    reader.onload=(ev)=>{
      try{
        const lines=ev.target.result.split(/\r?\n/).filter(l=>l.trim());
        if(lines.length<2){showToast("CSV has no data rows","error");e.target.value="";return;}
        const headers=lines[0].split(",").map(h=>h.trim().toLowerCase().replace(/[^a-z0-9]/g,""));
        const dateIdx=headers.findIndex(h=>h.includes("date"));
        const nameIdx=headers.findIndex(h=>h.includes("name")||h.includes("holiday"));
        const regionIdx=headers.findIndex(h=>h.includes("region"));
        if(dateIdx===-1||nameIdx===-1){showToast("CSV must have Date and Holiday Name columns","error");e.target.value="";return;}
        const newHols=[];const newRegs=new Set(proj.holidays?.regions||[]);
        lines.slice(1).forEach(line=>{
          const cols=line.match(/(".*?"|[^,]+|(?<=,)(?=,)|^(?=,)|(?<=,)$)/g)||line.split(",");
          const clean=cols.map(c=>c.trim().replace(/^"|"$/g,"").replace(/""/g,'"'));
          const date=(clean[dateIdx]||"").trim();
          const name=(clean[nameIdx]||"").trim();
          const region=(regionIdx>=0?(clean[regionIdx]||"").trim():"Custom")||"Custom";
          if(!date||!name||!/^\d{4}-\d{2}-\d{2}$/.test(date))return;
          newHols.push({date,name,region});
          if(region!=="Custom")newRegs.add(region);
        });
        if(!newHols.length){showToast("No valid rows found","error");e.target.value="";return;}
        const existing=proj.holidays?.dates||[];
        const merged=[...existing];
        let added=0;
        newHols.forEach(h=>{if(!merged.some(x=>x.date===h.date&&x.region===h.region)){merged.push(h);added++;}});
        merged.sort((a,b)=>a.date.localeCompare(b.date));
        updateProject({...proj,holidays:{...proj.holidays,dates:merged,regions:[...newRegs]}});
        showToast(`Imported ${added} holiday${added!==1?"s":""}${newHols.length-added>0?`, ${newHols.length-added} skipped`:""}`,added>0?"success":"error");
      }catch(err){showToast("Failed to parse CSV: "+err.message,"error");}
      e.target.value="";
    };
    reader.readAsText(file);
  };
  const csvHandleImport=(p,e,forceType)=>{
    const project=p||activeProject;
    const file=e.target.files?.[0];
    if(!file)return;
    const reader=new FileReader();
    reader.onload=(ev)=>{
      try{
        const{rows,headers}=csvParseCsvRows(ev.target.result);
        if(!rows.length){showToast("CSV has no data rows","error");e.target.value="";return;}
        const isMembersFile=forceType==="members"||(forceType!=="tasks"&&headers.includes("email")&&headers.includes("name")&&!headers.includes("task name"));
        if(isMembersFile){
          const newMembers=rows.filter(r=>r.name).map(r=>({id:"m"+uid(),name:r.name,email:r.email||"",role:r.role||"Member",avatar:r.name.split(" ").filter(Boolean).map(w=>w[0]).join("").slice(0,2).toUpperCase(),color:["#4f6ee8","#3b82f6","#22c55e","#f97316","#ec4899","#8b5cf6","#14b8a6"][Math.floor(Math.random()*7)]}));
          if(!newMembers.length){showToast("No valid members found in CSV","error");e.target.value="";return;}
          setMembers(prev=>{const byEmail={};prev.forEach(m=>{byEmail[m.email||m.id]=m;});newMembers.forEach(m=>{const k=m.email||m.id;if(!byEmail[k])byEmail[k]=m;});return Object.values(byEmail);});
          const existingIds=new Set(project.members||[]);
          const allM=[...(members||[]),...newMembers.filter(m=>!(members||[]).some(e2=>e2.email===m.email))];
          const byEmail2={};allM.forEach(m=>{if(m.email)byEmail2[m.email]=m;});
          const newIds=newMembers.map(m=>byEmail2[m.email]?.id||m.id).filter(id=>!existingIds.has(id));
          if(newIds.length)updateProject({...project,members:[...(project.members||[]),...newIds]});
          showToast(`${newMembers.length} member${newMembers.length!==1?"s":""} imported`,"success");
        } else {
          const firstRow=rows[0];
          if(!("task name" in firstRow)){showToast("CSV must have a 'Task Name' column","error");e.target.value="";return;}
          const memberByName={};(members||[]).forEach(m=>memberByName[m.name.toLowerCase()]=m);
          const getDate=(r,key)=>r[key]||r[key+" (dd/mm/yyyy)"]||"";
          const flat=rows.filter(r=>r["task name"]).map(r=>{
            const sanitizeDate=(s)=>{if(!s||typeof s!=="string")return null;const t=s.trim();if(/^\d{4}-\d{2}-\d{2}$/.test(t)&&!isNaN(new Date(t)))return t;const dm=t.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);if(dm){const iso=fromDisplay(t);if(!isNaN(new Date(iso)))return iso;}const d=new Date(t);if(!isNaN(d)){const y=d.getFullYear(),mo=String(d.getMonth()+1).padStart(2,"0"),dd=String(d.getDate()).padStart(2,"0");return`${y}-${mo}-${dd}`;}return null;};
            const sd=sanitizeDate(getDate(r,"start date"))||toISO(BASE_DATE);
            const ed=sanitizeDate(getDate(r,"end date"))||addWorkingDays(sd,4);
            const assignee=memberByName[(r["assignee"]||"").toLowerCase()]||null;
            return{id:"t"+uid(),name:r["task name"],type:r["type"]||"Task",group:r["group"]||"General",status:r["status"]||"To Do",priority:r["priority"]||"Normal",startDate:sd,endDate:ed,progress:parseInt(r["progress"])||0,description:r["description"]||"",assigneeId:assignee?assignee.id:"",parentName:r["parent task name"]||"",children:[],createdAt:new Date().toISOString()};
          });
          const byName={};flat.forEach(t=>byName[t.name]=t);
          const roots=[];flat.forEach(t=>{if(t.parentName&&byName[t.parentName])byName[t.parentName].children.push(t);else roots.push(t);delete t.parentName;});

          // Merge any new task types found in the import into the project's type registry
          const existingTypes=new Set(project.taskTypes||TASK_TYPES);
          const existingMeta={...TYPE_META,...(project.typeMeta||{})};
          const newTypes=[];
          flat.forEach(t=>{
            if(t.type&&!existingTypes.has(t.type)){
              existingTypes.add(t.type);
              newTypes.push(t.type);
              // Use default meta if available, otherwise create a default
              if(!existingMeta[t.type]){
                existingMeta[t.type]={icon:"✅",color:"#64748b"};
              }
            }
          });
          const mergedTaskTypes=[...(project.taskTypes||TASK_TYPES),...newTypes];
          updateProject({...project,tasks:[...(project.tasks||[]),...roots],
            taskTypes:mergedTaskTypes,typeMeta:existingMeta});
          showToast(`${flat.length} task${flat.length!==1?"s":""} imported`,"success");
        }
      }catch(err){showToast("Failed to parse CSV: "+err.message,"error");}
      e.target.value="";
    };
    reader.readAsText(file);
  };

  const VIEWS_WITH_LABEL={
    tasks:"tasks",split:"split",gantt:"gantt",members:"members",
    "project-dashboard":"project-dashboard",groups:"groups",types:"types"
  };

  // Mobile bottom tabs (only when inside a project)
  const MOBILE_TABS=[
    {id:"project-dashboard",label:"Overview"},
    {id:"tasks",label:"Tasks"},
    {id:"gantt",label:"Gantt"},
    {id:"split",label:"Split"},
    {id:"members",label:"Members"},
  ];
  const showBottomNav=isSmall&&navPage==="project"&&!!activeProject;

  return(
    <ToastCtx.Provider value={showToast}>
    <ProjectModalCtx.Provider value={setProjectModal}>
    <ThemeCtx.Provider value={th}>
    <div style={{fontFamily:"'Inter',sans-serif",background:th.rootBg,width:"100%",height:"100vh",display:"flex",flexDirection:"column",overflow:"hidden",transition:"background .25s"}}>
      <G th={th}/>

      <div data-zoom-wrapper="1" style={{display:"flex",flex:1,overflow:"hidden",height:"100%",zoom:isSmall?1:(zoom/100)*1.2}}>

        {/* Sidebar */}
        <Sidebar
          navPage={navPage==="project"?"projects":navPage}
          setNavPage={(p)=>{setNavPage(p);if(p!=="project")setActiveProject(null);}}
          onAddProject={()=>setShowAddProject(true)}
          navCollapsed={navCollapsed} setNavCollapsed={setNavCollapsed}
          night={night} setNight={setNight}
          zoom={zoom} setZoom={setZoom}
          iconMode={iconMode}/>

        {/* Sidebar collapse/expand toggle — desktop only, fixed so unaffected by zoom */}
        {!isSmall&&(
          <button
            onClick={()=>setIconMode(v=>!v)}
            title={iconMode?"Expand sidebar":"Collapse sidebar"}
            style={{
              position:"fixed",
              left:iconMode?45:229,
              top:44,
              width:22,height:22,
              borderRadius:"50%",
              border:`1px solid ${th.border}`,
              background:th.cardBg,
              color:th.textMuted,
              cursor:"pointer",
              display:"flex",alignItems:"center",justifyContent:"center",
              zIndex:2100,
              boxShadow:"0 1px 6px rgba(0,0,0,.15)",
              transition:"left .2s cubic-bezier(.4,0,.2,1)",
            }}>
            {iconMode
              ?<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
              :<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
            }
          </button>
        )}

        {/* Main content */}
        <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden",minHeight:0,paddingBottom:showBottomNav?56:0,background:th.rootBg}}>

          {/* Mobile topbar — always visible on small screens */}
          {isSmall&&(
            <div style={{height:48,background:th.cardBg,borderBottom:`1px solid ${th.border}`,display:"flex",alignItems:"center",padding:"0 16px",gap:12,flexShrink:0,zIndex:50}}>
              <button onClick={()=>setNavCollapsed(false)}
                style={{width:36,height:36,borderRadius:8,border:`1px solid ${th.border}`,background:"none",color:th.textMuted,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
                </svg>
              </button>
              <span style={{fontWeight:700,fontSize:15,color:th.textPrimary,flex:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>
                {navPage==="project"&&activeProject?activeProject.name:navPage==="projects"?"Projects":"Dashboard"}
              </span>
            </div>
          )}

          {/* Page content */}
          <div style={{flex:1,overflow:"hidden",display:"flex",flexDirection:"column"}} className="fade-in">
            {navPage==="dashboard"&&(
              <DashboardView projects={projects} members={members}
                onSelectProject={selectProject} onAddProject={()=>setShowAddProject(true)}
                onViewAllProjects={()=>setNavPage("projects")}/>
            )}
            {navPage==="projects"&&(
              <ProjectsListView projects={projects} members={members}
                onSelectProject={selectProject} onAddProject={()=>setShowAddProject(true)}
                onUpdateProject={updateProject} onUpdateMembers={setMembers}/>
            )}
            {navPage==="project"&&activeProject&&(
              <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden",background:th.rootBg}}>
                {/* Header — transparent, sits on grey background */}
                <ProjectHeader
                  project={activeProject} members={members}
                  activePage={activePage} setActivePage={setActivePage}
                  onBack={()=>{setNavPage("projects");setActiveProject(null);}}
                  onEdit={()=>setEditProjectData(activeProject)}
                  onDelete={()=>deleteProject(activeProject.id)}
                  onManageGroups={()=>setShowManageGroups(true)}
                  onManageTypes={()=>setShowManageTypes(true)}
                  onAddTask={()=>setShowAddTask(true)}
                  csvHandlers={{
                    importTasks:(e)=>csvHandleImport(activeProject,e,"tasks"),
                    exportTasks:()=>csvHandleExportTasks(activeProject),
                    templateTasks:csvHandleTemplateTasks,
                    importMembers:(e)=>csvHandleImport(activeProject,e,"members"),
                    exportMembers:()=>csvHandleExportMembers(activeProject),
                    templateMembers:csvHandleTemplateMembers,
                    importHolidays:(e)=>csvHandleImportHolidays(activeProject,e),
                    exportHolidays:()=>csvHandleExportHolidays(activeProject),
                    templateHolidays:csvHandleTemplateHolidays,
                  }}
/>
                {/* White content card with padding on all sides */}
                <div style={{flex:1,overflow:"hidden",padding:isSmall?0:"16px 16px 16px"}} className="fade-in">
                  <div style={{height:"100%",background:th.cardBg,borderRadius:isSmall?0:12,border:isSmall?"none":`1px solid ${th.border}`,overflow:"hidden",display:"flex",flexDirection:"column"}}>
                    {activePage==="project-dashboard"&&<ProjectDashboardView project={activeProject} members={members}
                      onNavigateTasks={(filter)=>{setTaskFilter(filter);setActivePage("tasks");}}
                      onAddTask={()=>setShowAddTask(true)}
                      onGoToMembers={()=>setActivePage("members")}
                      onGoToGantt={()=>setActivePage("gantt")}
                      />}
                    {activePage==="tasks"&&(
                      <TaskFilterCtx.Provider value={taskFilter}>
                        <TaskListView project={activeProject} members={members} onUpdateProject={updateProject}
                          csvHandlers={{importTasks:(e)=>csvHandleImport(activeProject,e,"tasks"),exportTasks:()=>csvHandleExportTasks(activeProject),templateTasks:csvHandleTemplateTasks}}/>
                      </TaskFilterCtx.Provider>
                    )}
                    {activePage==="split"&&<SplitView project={activeProject} members={members} onUpdateProject={updateProject}/>}
                    {activePage==="gantt"&&<GanttView project={activeProject} members={members} onUpdateProject={updateProject}/>}
                    {activePage==="members"&&<MembersView project={activeProject} members={members} setMembers={setMembers} onUpdateProject={updateProject}
                      csvHandlers={{importMembers:(e)=>csvHandleImport(activeProject,e,"members"),exportMembers:()=>csvHandleExportMembers(activeProject),templateMembers:csvHandleTemplateMembers}}/>}
                    {activePage==="groups"&&<ManageGroupsInline project={activeProject} onUpdateProject={updateProject}/>}
                    {activePage==="types"&&<ManageTypesInline project={activeProject} onUpdateProject={updateProject}/>}
                    {activePage==="holidays"&&<ManageHolidaysInline project={activeProject} onUpdateProject={updateProject} members={members}/>}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Project-level modal (rendered outside zoom wrapper for correct positioning) */}
      {projectModal&&(typeof projectModal==="function"?projectModal():(
        <TaskModal
          key={projectModal.m?.task?.id||"new"}
          task={projectModal.m?.mode==="edit"?projectModal.m.task:null}
          parentType={projectModal.m?.parentType||null}
          members={projectModal.members}
          groups={projectModal.groups}
          taskTypes={projectModal.taskTypes}
          typeMeta={projectModal.typeMeta}
          project={projectModal.project}
          allTasks={collectAll(projects.find(p=>p.id===projectModal.project?.id)?.tasks||[])}
          onSave={(form)=>{
            const {m,project:proj,groups:grps,onSave}=projectModal;
            // Use fresh activeProject tasks for the save
            const freshProj=projects.find(p=>p.id===proj.id)||proj;
            let tasks;
            if(m?.mode==="edit") tasks=updateById(freshProj.tasks,form.id,()=>({...form}));
            else if(m?.mode==="newChild"&&m.parentId) tasks=addChild(freshProj.tasks,m.parentId,{...form,id:"t"+uid()});
            else tasks=[...freshProj.tasks,{...form,id:"t"+uid()}];
            // Sort + propagate parent dates from children
            tasks=normalizeTaskTree(tasks);
            const updGroups=form.group&&!grps.includes(form.group)?[...grps,form.group]:grps;
            updateProject({...freshProj,tasks,groups:updGroups});
            showToast(m?.mode==="edit"?`Task "${form.name}" updated`:`Task "${form.name}" created`,"success");
            onSave&&onSave(form);
          }}
          onDelete={(id)=>{
            const {project:proj,onDelete}=projectModal;
            const freshProj=projects.find(p=>p.id===proj.id)||proj;
            updateProject({...freshProj,tasks:deleteById(freshProj.tasks,id)});
            showToast("Task deleted","delete");
            onDelete&&onDelete(id);
          }}
          onClose={()=>projectModal.onClose&&projectModal.onClose()}
          defaultGroup={projectModal.m?.defaultGroup}
        />
      ))}

      {/* Mobile bottom nav */}
      {showBottomNav&&(
        <div style={{position:"fixed",bottom:0,left:0,right:0,height:56,background:th.cardBg,borderTop:`1px solid ${th.border}`,display:"flex",alignItems:"stretch",justifyContent:"space-around",zIndex:100}}>
          {MOBILE_TABS.map(v=>{
            const act=activePage===v.id;
            const icon=TAB_ICONS[v.id];
            return(
              <button key={v.id} onClick={()=>setActivePage(v.id)}
                style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:3,background:"none",border:"none",cursor:"pointer",color:act?th.accent:th.textMuted,borderTop:act?`2px solid ${th.accent}`:"2px solid transparent",transition:"color .15s"}}>
                <span style={{display:"flex",alignItems:"center",justifyContent:"center",width:22,height:22}}>
                  {icon&&React.cloneElement(icon,{width:18,height:18})}
                </span>
                <span style={{fontSize:9,fontWeight:act?700:500,letterSpacing:"0.01em"}}>{v.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {showAddProject&&<AddProjectModal onSave={addProject} onClose={()=>setShowAddProject(false)}/>}
      {editProjectData&&<AddProjectModal existing={editProjectData} onSave={(updated)=>{updateProject(updated);setEditProjectData(null);showToast(`Project "${updated.name}" saved`,"success");}} onClose={()=>setEditProjectData(null)}/>}
      {activeProject&&showManageGroups&&<ManageGroupsModal project={activeProject} onUpdateProject={updateProject} onClose={()=>setShowManageGroups(false)}/>}
      {activeProject&&showManageTypes&&<ManageTypesModal project={activeProject} onUpdateProject={updateProject} onClose={()=>setShowManageTypes(false)}/>}
      {activeProject&&showAddTask&&(
        <TaskModal
          task={null} parentType={null}
          members={members}
          groups={activeProject.groups||["General"]}
          taskTypes={activeProject.taskTypes||TASK_TYPES}
          typeMeta={activeProject.typeMeta||TYPE_META}
          project={activeProject}
          allTasks={collectAll(activeProject.tasks||[])}
          onSave={(form)=>{
            const newTask={...form,id:"t"+uid()};
            const freshProj=projects.find(p=>p.id===activeProject.id)||activeProject;
            let tasks=[...freshProj.tasks,newTask];
            tasks=normalizeTaskTree(tasks);
            const grps=freshProj.groups||["General"];
            const updGroups=form.group&&!grps.includes(form.group)?[...grps,form.group]:grps;
            updateProject({...freshProj,tasks,groups:updGroups});
            showToast(`Task "${newTask.name}" created`,"success");
            setShowAddTask(false);
          }}
          onDelete={()=>{}}
          onClose={()=>setShowAddTask(false)}
        />
      )}
    </div>
    <ToastContainer toasts={toasts}/>
    {showCmdPalette&&(
      <CommandPalette
        projects={projects} members={members}
        activeProject={activeProject} navPage={navPage}
        onClose={()=>setShowCmdPalette(false)}
        onSelectProject={(p,page)=>{
          if(p){selectProject(p);}
          else if(page==="dashboard"){setNavPage("dashboard");setActiveProject(null);}
          else if(page==="projects"){setNavPage("projects");setActiveProject(null);}
        }}
        onAddProject={()=>setShowAddProject(true)}
        onAddTask={()=>activeProject&&setShowAddTask(true)}
      />
    )}
    {showShortcuts&&<ShortcutsHelp onClose={()=>setShowShortcuts(false)}/>}
    {/* ? help button — hidden when task panel is open */}
    {!isSmall&&!projectModal&&(
      <button onClick={()=>setShowShortcuts(v=>!v)}
        title="Keyboard shortcuts (?)"
        style={{position:"fixed",bottom:20,right:20,zIndex:9000,
          width:32,height:32,borderRadius:"50%",
          border:`1px solid ${th.border}`,
          background:th.cardBg,color:th.textMuted,
          cursor:"pointer",fontSize:14,fontWeight:700,
          display:"flex",alignItems:"center",justifyContent:"center",
          boxShadow:"0 2px 8px rgba(0,0,0,.12)",
          transition:"all .15s"}}>?</button>
    )}
    </ThemeCtx.Provider>
    </ProjectModalCtx.Provider>
    </ToastCtx.Provider>
  );
}

// ─── INLINE GROUP/TYPE VIEWS (for tab routing) ────────────────────────────────
// ─── MANAGE HOLIDAYS INLINE ───────────────────────────────────────────────────
function ManageHolidaysInline({project,onUpdateProject,members}){
  const th=useTheme();
  const tIS=mkIS(th);
  const showToast=useToast();

  // holidays: array of {date, name, region}  — region="Custom" means applies to all
  const [holidays,setHolidays]=useState(project.holidays?.dates||[]);
  const [dirty,setDirty]=useState(false);
  // regions: user-managed list of region names (Custom is always present)
  const [regions,setRegions]=useState(()=>{
    const saved=project.holidays?.regions;
    if(saved&&saved.length)return saved;
    // seed from any existing holiday regions
    const fromHols=[...new Set((project.holidays?.dates||[]).map(h=>h.region||"Custom").filter(r=>r!=="Custom"))];
    return fromHols.length?fromHols:[];
  });
  const [activeTab,setActiveTab]=useState("Custom");
  const [newRegionName,setNewRegionName]=useState("");
  const [showAddRegion,setShowAddRegion]=useState(false);
  const [newH,setNewH]=useState({date:toISO(new Date()),name:""});
  const [editIdx,setEditIdx]=useState(null);
  const [editVal,setEditVal]=useState({name:"",date:""});
  const [presetRegion,setPresetRegion]=useState("None");

  // Region color palette — cycles for user-created regions
  const REGION_PALETTE=["#3b82f6","#f97316","#22c55e","#8b5cf6","#ec4899","#14b8a6","#f59e0b","#ef4444","#6366f1","#0ea5e9"];
  const regionColor=(r)=>{
    if(REGION_COLORS[r])return REGION_COLORS[r];
    let h=0;for(let i=0;i<r.length;i++)h=(h*31+r.charCodeAt(i))%REGION_PALETTE.length;
    return REGION_PALETTE[h];
  };

  const allTabs=["Custom",...regions]; // Custom always first

  const save=()=>{
    onUpdateProject({...project,holidays:{dates:holidays,regions}});
    showToast("Holidays saved","success");
    setDirty(false);
  };
  const resetHolidays=()=>{
    setHolidays(project.holidays?.dates||[]);
    setRegions(project.holidays?.regions||[]);
    setDirty(false);
    setEditIdx(null);
  };

  // Holidays for the currently active tab
  const tabHolidays=useMemo(()=>{
    return holidays.map((h,i)=>({...h,_idx:i})).filter(h=>(h.region||"Custom")===activeTab);
  },[holidays,activeTab]);

  const addHoliday=()=>{
    if(!newH.date||!newH.name.trim())return;
    if(holidays.some(h=>h.date===newH.date&&(h.region||"Custom")===activeTab)){
      showToast("This date is already added for this region","error");return;
    }
    setHolidays(h=>[...h,{date:newH.date,name:newH.name.trim(),region:activeTab}]
      .sort((a,b)=>a.date.localeCompare(b.date)));
    setNewH({date:toISO(new Date()),name:""});
    setDirty(true);
  };

  const loadPreset=(regionOverride)=>{
    const r=regionOverride||presetRegion;
    if(!r||r==="None")return;
    const currentYear=new Date().getFullYear();
    // Only load dates for current year and next year — skip past years
    const preset=(REGION_HOLIDAYS[r]||[])
      .filter(h=>parseInt(h.date.slice(0,4))>=currentYear)
      .map(h=>({date:h.date,name:h.name,region:r}));
    let added=0;
    setHolidays(prev=>{
      const merged=[...prev];
      preset.forEach(p=>{if(!merged.some(h=>h.date===p.date&&h.region===p.region)){merged.push(p);added++;}});
      return merged.sort((a,b)=>a.date.localeCompare(b.date));
    });
    if(!regions.includes(r))setRegions(prev=>[...prev,r]);
    setDirty(true);
    setTimeout(()=>{showToast(`Loaded ${added} new holidays from ${r}`,"success");setActiveTab(r);},0);
  };

  const addRegion=()=>{
    const n=newRegionName.trim();
    if(!n||allTabs.includes(n))return;
    setRegions(r=>[...r,n]);
    setNewRegionName("");
    setShowAddRegion(false);
    setActiveTab(n);
    setDirty(true);
  };
  const removeRegion=(name)=>{
    // remove all holidays for that region
    setHolidays(h=>h.filter(x=>(x.region||"Custom")!==name));
    setRegions(r=>r.filter(x=>x!==name));
    if(activeTab===name)setActiveTab("Custom");
    setDirty(true);
  };

  const startEdit=(i)=>{
    setEditIdx(i);
    setEditVal({name:holidays[i].name,date:holidays[i].date});
  };
  const commitEdit=()=>{
    if(!editVal.name.trim()||!editVal.date)return;
    setHolidays(prev=>prev.map((h,i)=>i===editIdx?{...h,name:editVal.name.trim(),date:editVal.date}:h)
      .sort((a,b)=>a.date.localeCompare(b.date)));
    setEditIdx(null);
    setDirty(true);
  };
  const removeHoliday=(i)=>{setHolidays(h=>h.filter((_,j)=>j!==i));setDirty(true);if(editIdx===i)setEditIdx(null);};

  const fmtDate=(s)=>{try{const d=new Date(s+"T00:00:00");return d.toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"});}catch{return s;}};
  const isPresetRegion=(r)=>["UAE","India","Pakistan"].includes(r);

  const importRef=useRef(null);

  const handleExport=()=>{
    const name=(project.name||"project").replace(/\s+/g,"-");
    downloadCSV(`${name}-holidays.csv`,holidaysToCSV(holidays));
  };

  const handleImport=(e)=>{
    const file=e.target.files?.[0];
    if(!file)return;
    const reader=new FileReader();
    reader.onload=(ev)=>{
      try{
        const lines=ev.target.result.split(/\r?\n/).filter(l=>l.trim());
        if(lines.length<2){showToast("CSV has no data rows","error");e.target.value="";return;}
        const headers=lines[0].split(",").map(h=>h.trim().toLowerCase().replace(/[^a-z0-9]/g,""));
        const dateIdx=headers.findIndex(h=>h.includes("date"));
        const nameIdx=headers.findIndex(h=>h.includes("name")||h.includes("holiday"));
        const regionIdx=headers.findIndex(h=>h.includes("region"));
        if(dateIdx===-1||nameIdx===-1){showToast("CSV must have Date and Holiday Name columns","error");e.target.value="";return;}
        const newHols=[];
        const newRegs=new Set(regions);
        lines.slice(1).forEach(line=>{
          const cols=line.match(/(".*?"|[^,]+|(?<=,)(?=,)|^(?=,)|(?<=,)$)/g)||line.split(",");
          const clean=cols.map(c=>c.trim().replace(/^"|"$/g,"").replace(/""/g,'"'));
          const date=(clean[dateIdx]||"").trim();
          const name=(clean[nameIdx]||"").trim();
          const region=(regionIdx>=0?(clean[regionIdx]||"").trim():"Custom")||"Custom";
          if(!date||!name)return;
          if(!/^\d{4}-\d{2}-\d{2}$/.test(date)){return;}
          newHols.push({date,name,region});
          if(region!=="Custom")newRegs.add(region);
        });
        if(!newHols.length){showToast("No valid holiday rows found","error");e.target.value="";return;}
        setHolidays(prev=>{
          const merged=[...prev];
          let added=0;
          newHols.forEach(h=>{
            if(!merged.some(x=>x.date===h.date&&x.region===h.region)){merged.push(h);added++;}
          });
          showToast(`Imported ${added} holiday${added!==1?"s":""}${newHols.length-added>0?`, ${newHols.length-added} skipped (duplicate)`:""}`, added>0?"success":"error");
          return merged.sort((a,b)=>a.date.localeCompare(b.date));
        });
        setRegions([...newRegs]);
        setDirty(true);
      }catch(err){showToast("Failed to parse CSV: "+err.message,"error");}
      e.target.value="";
    };
    reader.readAsText(file);
  };

  return(
    <div style={{flex:1,overflowY:"auto",padding:"24px 28px",background:th.cardBg}}>
      <div style={{maxWidth:680}}>

        {/* ── Header ── */}
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:6}}>
          <div>
            <h2 style={{fontSize:16,fontWeight:700,color:th.textPrimary,margin:0}}>Holidays & Leaves</h2>
            <p style={{fontSize:12,color:th.textMuted,marginTop:3,marginBottom:0}}>
              Manage holidays per region. <strong style={{color:th.textPrimary}}>Custom</strong> holidays apply to all members regardless of region.
            </p>
          </div>
          <div style={{display:"flex",gap:6,alignItems:"center",flexShrink:0}}>
            {/* Hidden file input for import */}
            <input ref={importRef} type="file" accept=".csv" style={{display:"none"}} onChange={handleImport}/>
            {/* Template download */}
            <button onClick={()=>downloadCSV("holidays-template.csv",CSV_TEMPLATE_HOLIDAYS)}
              title="Download CSV template"
              className="btn-ghost"
              style={{display:"flex",alignItems:"center",gap:4,padding:"6px 10px",borderRadius:7,
                border:`1px solid ${th.border}`,background:"none",color:th.textMuted,
                cursor:"pointer",fontSize:11,fontWeight:500}}>
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
              Template
            </button>
            {/* Import */}
            <button onClick={()=>importRef.current?.click()}
              className="btn-ghost"
              style={{display:"flex",alignItems:"center",gap:4,padding:"6px 10px",borderRadius:7,
                border:`1px solid ${th.border}`,background:"none",color:th.textMuted,
                cursor:"pointer",fontSize:11,fontWeight:500}}>
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
              Import
            </button>
            {/* Export */}
            <button onClick={handleExport} disabled={!holidays.length}
              className="btn-ghost"
              style={{display:"flex",alignItems:"center",gap:4,padding:"6px 10px",borderRadius:7,
                border:`1px solid ${th.border}`,background:"none",
                color:holidays.length?th.textMuted:th.textFaint,
                cursor:holidays.length?"pointer":"not-allowed",fontSize:11,fontWeight:500,
                opacity:holidays.length?1:0.5}}>
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
              Export
            </button>
            {/* Save */}
            <button onClick={save}
              style={{padding:"6px 14px",borderRadius:9,border:"none",
                background:dirty?th.accent:th.border,color:dirty?"#fff":th.textMuted,
                cursor:dirty?"pointer":"default",fontSize:12,fontWeight:600,
                display:"flex",alignItems:"center",gap:6,transition:"all .15s",
                boxShadow:dirty?`0 2px 8px ${th.accent}44`:"none"}}>
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
              {dirty?"Save Changes":"Saved"}
            </button>
          </div>
        </div>

        {dirty&&(
          <div style={{fontSize:11,color:th.accent,background:th.accent+"12",border:`1px solid ${th.accent}30`,
            borderRadius:7,padding:"5px 12px",marginBottom:16,display:"inline-flex",alignItems:"center",gap:8}}>
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            Unsaved changes — not yet applied to Gantt
            <button onClick={resetHolidays}
              style={{background:"none",border:`1px solid ${th.accent}40`,borderRadius:5,
                color:th.accent,cursor:"pointer",fontSize:10,fontWeight:600,padding:"1px 8px",lineHeight:"16px"}}>
              Reset
            </button>
          </div>
        )}

        {/* ── Region tab bar ── */}
        <div style={{display:"flex",alignItems:"center",gap:0,marginTop:dirty?0:16,marginBottom:20,
          borderBottom:`1px solid ${th.border}`,overflowX:"auto",paddingBottom:0}}
          className="tab-scroll-row">
          {allTabs.map(r=>{
            const active=activeTab===r;
            const rc=regionColor(r);
            const count=holidays.filter(h=>(h.region||"Custom")===r).length;
            return(
              <button key={r} onClick={()=>setActiveTab(r)}
                style={{
                  display:"flex",alignItems:"center",gap:6,
                  padding:"9px 16px",
                  border:"none",borderBottom:active?`2px solid ${rc}`:"2px solid transparent",
                  background:"none",
                  color:active?rc:th.textMuted,
                  cursor:"pointer",fontSize:12,fontWeight:active?700:400,
                  whiteSpace:"nowrap",flexShrink:0,
                  marginBottom:-1,
                  transition:"color .12s",
                }}>
                {r==="Custom"&&(
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>
                )}
                {r}
                {count>0&&(
                  <span style={{fontSize:9,fontWeight:700,padding:"1px 5px",borderRadius:8,
                    background:active?rc+"20":th.border,
                    color:active?rc:th.textFaint}}>
                    {count}
                  </span>
                )}
                {r!=="Custom"&&r!=="UAE"&&r!=="India"&&r!=="Pakistan"&&(
                  <span onClick={e=>{e.stopPropagation();removeRegion(r);}}
                    title="Remove region"
                    style={{marginLeft:2,opacity:.5,fontSize:11,lineHeight:1,cursor:"pointer",
                      display:"flex",alignItems:"center"}}>×</span>
                )}
              </button>
            );
          })}

          {/* + Add Region button */}
          {!showAddRegion&&(
            <button onClick={()=>setShowAddRegion(true)}
              style={{display:"flex",alignItems:"center",gap:5,padding:"9px 12px",
                border:"none",borderBottom:"2px solid transparent",background:"none",
                color:th.textFaint,cursor:"pointer",fontSize:11,fontWeight:500,
                whiteSpace:"nowrap",flexShrink:0,marginBottom:-1,transition:"color .12s"}}
              className="btn-ghost">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              Add Region
            </button>
          )}
          {showAddRegion&&(
            <div style={{display:"flex",alignItems:"center",gap:5,padding:"5px 8px",flexShrink:0}}>
              <input autoFocus value={newRegionName} onChange={e=>setNewRegionName(e.target.value)}
                onKeyDown={e=>{if(e.key==="Enter")addRegion();if(e.key==="Escape"){setShowAddRegion(false);setNewRegionName("");}}}
                placeholder="Region name…"
                style={{...tIS,height:28,fontSize:12,width:130,padding:"4px 8px"}}/>
              <button onClick={addRegion} disabled={!newRegionName.trim()||allTabs.includes(newRegionName.trim())}
                style={{height:28,padding:"0 10px",borderRadius:7,border:"none",
                  background:newRegionName.trim()&&!allTabs.includes(newRegionName.trim())?th.accent:th.border,
                  color:"#fff",cursor:"pointer",fontSize:11,fontWeight:600,flexShrink:0}}>Add</button>
              <button onClick={()=>{setShowAddRegion(false);setNewRegionName("");}}
                style={{height:28,width:28,borderRadius:7,border:`1px solid ${th.border}`,
                  background:"none",color:th.textMuted,cursor:"pointer",fontSize:13,
                  display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>✕</button>
            </div>
          )}
        </div>

        {/* ── Tab content ── */}
        <div>

          {/* Custom tab description */}
          {activeTab==="Custom"&&(
            <div style={{display:"flex",alignItems:"center",gap:8,padding:"8px 12px",borderRadius:8,
              background:th.night?"rgba(139,92,246,0.08)":"rgba(139,92,246,0.06)",
              border:"1px solid rgba(139,92,246,0.18)",marginBottom:16}}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              <span style={{fontSize:11,color:"#8b5cf6",fontWeight:500}}>
                Custom holidays are shared across <strong>all members</strong>, regardless of their region.
              </span>
            </div>
          )}

          {/* Load preset — only for known preset regions or when on a named region tab */}
          {activeTab!=="Custom"&&isPresetRegion(activeTab)&&(
            <div style={{padding:"10px 14px",borderRadius:10,border:`1px solid ${th.border}`,
              background:th.night?"rgba(255,255,255,0.02)":th.panelBg,marginBottom:16,
              display:"flex",alignItems:"center",gap:10,flexWrap:"wrap"}}>
              <span style={{fontSize:11,color:th.textMuted,fontWeight:500}}>
                Load pre-built {activeTab} holidays:
              </span>
              <button onClick={()=>{setPresetRegion(activeTab);loadPreset();}}
                style={{padding:"5px 14px",borderRadius:8,border:`1px solid ${regionColor(activeTab)}40`,
                  background:regionColor(activeTab)+"12",
                  color:regionColor(activeTab),cursor:"pointer",
                  fontSize:11,fontWeight:600,display:"flex",alignItems:"center",gap:5}}>
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                Load {(REGION_HOLIDAYS[activeTab]||[]).length} {activeTab} Holidays
              </button>
              <span style={{fontSize:10,color:th.textFaint}}>Duplicates will be skipped.</span>
            </div>
          )}

          {/* Holidays list for active tab */}
          {tabHolidays.length===0?(
            <div style={{fontSize:12,color:th.textFaint,padding:"28px 0",textAlign:"center",
              border:`1px dashed ${th.border}`,borderRadius:10,marginBottom:16}}>
              {activeTab==="Custom"
                ?"No custom holidays yet. Add one below — it will apply to all members."
                :`No holidays for ${activeTab} yet.${isPresetRegion(activeTab)?" Load the preset above or add manually.":""}`
              }
            </div>
          ):(
            <div style={{borderRadius:10,border:`1px solid ${regionColor(activeTab)}25`,overflow:"hidden",marginBottom:16}}>
              {/* Region header strip */}
              <div style={{display:"flex",alignItems:"center",gap:8,padding:"7px 12px",
                background:regionColor(activeTab)+"10",borderBottom:`1px solid ${regionColor(activeTab)}20`}}>
                <div style={{width:7,height:7,borderRadius:"50%",background:regionColor(activeTab),flexShrink:0}}/>
                <span style={{fontSize:11,fontWeight:700,color:regionColor(activeTab),textTransform:"uppercase",letterSpacing:.4}}>
                  {activeTab}
                </span>
                <span style={{fontSize:10,color:regionColor(activeTab),opacity:.7}}>
                  {tabHolidays.length} date{tabHolidays.length!==1?"s":""}
                </span>
                <div style={{flex:1}}/>
                <button onClick={()=>{
                  const idxs=new Set(tabHolidays.map(h=>h._idx));
                  setHolidays(prev=>prev.filter((_,i)=>!idxs.has(i)));
                  setDirty(true);
                }}
                  style={{fontSize:10,color:regionColor(activeTab),background:"none",
                    border:`1px solid ${regionColor(activeTab)}30`,
                    borderRadius:5,padding:"2px 8px",cursor:"pointer",fontWeight:600}}>
                  Remove all
                </button>
              </div>
              {/* Rows */}
              {tabHolidays.map((h)=>{
                const isEditing=editIdx===h._idx;
                const rc=regionColor(activeTab);
                return(
                  <div key={h._idx} style={{borderBottom:`1px solid ${th.border}22`,
                    background:isEditing?(th.night?"rgba(255,255,255,0.04)":rc+"06"):"transparent"}}>
                    {isEditing?(
                      <div style={{padding:"8px 12px",display:"flex",flexDirection:"column",gap:6}}>
                        <div style={{display:"flex",gap:6,alignItems:"center",flexWrap:"wrap"}}>
                          <input type="date" value={editVal.date}
                            onChange={e=>setEditVal(v=>({...v,date:e.target.value}))}
                            style={{...tIS,height:30,fontSize:12,flexShrink:0}}/>
                          <input value={editVal.name}
                            onChange={e=>setEditVal(v=>({...v,name:e.target.value}))}
                            onKeyDown={e=>e.key==="Enter"&&commitEdit()}
                            placeholder="Holiday name…"
                            style={{...tIS,flex:1,minWidth:120,height:30,fontSize:12}}/>
                        </div>
                        <div style={{display:"flex",gap:6,justifyContent:"flex-end"}}>
                          <button onClick={()=>setEditIdx(null)}
                            style={{padding:"3px 10px",borderRadius:6,border:`1px solid ${th.border}`,
                              background:"none",color:th.textMuted,cursor:"pointer",fontSize:11}}>Cancel</button>
                          <button onClick={commitEdit}
                            style={{padding:"3px 10px",borderRadius:6,border:"none",
                              background:th.accent,color:"#fff",cursor:"pointer",fontSize:11,fontWeight:600}}>Done</button>
                        </div>
                      </div>
                    ):(
                      <div style={{display:"flex",alignItems:"center",gap:8,padding:"8px 12px"}}>
                        <div style={{flex:1,minWidth:0}}>
                          <span style={{fontSize:12,fontWeight:500,color:th.textPrimary}}>{h.name}</span>
                        </div>
                        <span style={{fontSize:10,color:th.textFaint,flexShrink:0,whiteSpace:"nowrap"}}>{fmtDate(h.date)}</span>
                        <button onClick={()=>startEdit(h._idx)}
                          style={{background:"none",border:`1px solid ${th.border}`,color:th.textMuted,
                            cursor:"pointer",fontSize:10,padding:"2px 7px",borderRadius:5,flexShrink:0}}
                          className="btn-ghost">Edit</button>
                        <button onClick={()=>removeHoliday(h._idx)}
                          style={{background:"none",border:"none",color:th.textFaint,cursor:"pointer",
                            fontSize:14,padding:"2px 4px",borderRadius:4,flexShrink:0,lineHeight:1}}
                          className="btn-ghost">✕</button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* ── Add entry row ── */}
          <div style={{padding:"14px",borderRadius:10,border:`1px dashed ${th.border}`,
            background:th.night?"rgba(255,255,255,0.01)":"rgba(0,0,0,0.01)"}}>
            <div style={{fontSize:11,fontWeight:700,color:th.textMuted,textTransform:"uppercase",
              letterSpacing:.7,marginBottom:10}}>
              Add to {activeTab==="Custom"?"Custom (all members)":activeTab}
            </div>
            <div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"}}>
              <input type="date" value={newH.date} onChange={e=>setNewH(v=>({...v,date:e.target.value}))}
                style={{...tIS,height:34,fontSize:12,flexShrink:0}}/>
              <input value={newH.name} onChange={e=>setNewH(v=>({...v,name:e.target.value}))}
                placeholder="Holiday name…" onKeyDown={e=>e.key==="Enter"&&addHoliday()}
                style={{...tIS,flex:1,minWidth:140,height:34,fontSize:12}}/>
              <button onClick={addHoliday} disabled={!newH.name.trim()}
                style={{padding:"0 18px",height:34,borderRadius:8,border:"none",
                  background:newH.name.trim()?regionColor(activeTab):th.border,
                  color:"#fff",cursor:newH.name.trim()?"pointer":"not-allowed",
                  fontSize:12,fontWeight:600,flexShrink:0,
                  boxShadow:newH.name.trim()?`0 2px 6px ${regionColor(activeTab)}44`:"none",
                  transition:"all .15s"}}>
                + Add
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}


function ManageGroupsInline({project,onUpdateProject}){
  const th=useTheme();
  const showToast=useToast();
  const tIS=mkIS(th);
  const [groups,setGroups]=useState(project.groups||["General"]);
  const [newName,setNewName]=useState("");
  const [editing,setEditing]=useState(null);
  const [dirty,setDirty]=useState(false);
  const renamesRef=useRef({});
  useEffect(()=>{renamesRef.current={};},[]);

  // Task count per group
  const taskCounts=useMemo(()=>{
    const counts={};
    collectAll(project.tasks||[]).forEach(t=>{const g=t.group||"General";counts[g]=(counts[g]||0)+1;});
    return counts;
  },[project.tasks]);

  const save=(grpsOverride)=>{
    const grps=grpsOverride||groups;
    let finalGroups=grps;
    if(editing!==null){const newVal=editing.value.trim();if(newVal)finalGroups=grps.map((g,i)=>i===editing.idx?newVal:g);}
    const renames={...renamesRef.current};
    if(editing!==null){const oldName=grps[editing.idx];const newVal=editing.value.trim();if(oldName&&newVal&&oldName!==newVal)renames[oldName]=newVal;}
    const applyRenames=(ts)=>ts.map(t=>{const newGroup=renames[t.group]!=null?renames[t.group]:t.group;return{...t,group:newGroup,children:applyRenames(t.children||[])};});
    const tasks=Object.keys(renames).length>0?applyRenames(project.tasks):project.tasks;
    onUpdateProject({...project,groups:finalGroups,tasks});
    showToast("Groups saved","success");
    setDirty(false);
  };

  const commitEdit=(idx)=>{
    if(!editing||editing.idx!==idx)return;
    const val=editing.value.trim();const oldName=groups[idx];
    if(oldName&&val&&oldName!==val)renamesRef.current[oldName]=val;
    if(val){setGroups(g=>g.map((x,i)=>i===idx?val:x));setDirty(true);}
    setEditing(null);
  };

  const [confirmRemove,setConfirmRemove]=useState(null); // {idx, moveTo}

  const addGroup=()=>{
    const n=newName.trim();
    if(!n||groups.includes(n))return;
    setGroups(g=>[...g,n]);
    setNewName("");
    setDirty(true);
  };

  const removeGroup=(idx)=>{
    if(groups.length<=1)return;
    const name=groups[idx];
    const hasTasks=collectAll(project.tasks||[]).some(t=>(t.group||"General")===name);
    if(hasTasks){
      // Ask where to move tasks first
      const defaultTarget=groups.find((_,i)=>i!==idx)||groups[0];
      setConfirmRemove({idx,moveTo:defaultTarget});
    } else {
      setGroups(g=>g.filter((_,i)=>i!==idx));
      setDirty(true);
    }
  };

  const confirmRemoveGroup=()=>{
    if(!confirmRemove)return;
    const {idx,moveTo}=confirmRemove;
    const name=groups[idx];
    // Move tasks from removed group to target group
    const moveTasks=(ts)=>ts.map(t=>({
      ...t,
      group:(t.group||"General")===name?moveTo:t.group,
      children:moveTasks(t.children||[]),
    }));
    const newTasks=moveTasks(project.tasks||[]);
    const newGroups=groups.filter((_,i)=>i!==idx);
    // Update renames to reflect the removal
    renamesRef.current[name]=moveTo;
    setGroups(newGroups);
    setDirty(true);
    setConfirmRemove(null);
    // Auto-save immediately since tasks are being moved
    const applyRenames=(ts)=>ts.map(t=>{const ng=renamesRef.current[t.group]!=null?renamesRef.current[t.group]:t.group;return{...t,group:ng,children:applyRenames(t.children||[])};});
    onUpdateProject({...project,groups:newGroups,tasks:applyRenames(newTasks)});
    showToast(`Group removed, tasks moved to "${moveTo}"`,"success");
    setDirty(false);
  };

  const resetGroups=()=>{
    setGroups(project.groups||["General"]);
    renamesRef.current={};
    setEditing(null);
    setDirty(false);
  };

  const move=(idx,dir)=>{
    const next=[...groups];const swap=idx+dir;
    if(swap<0||swap>=next.length)return;
    [next[idx],next[swap]]=[next[swap],next[idx]];
    setGroups(next);setDirty(true);
  };

  return(
    <div style={{flex:1,overflowY:"auto",padding:"24px 28px",background:th.cardBg}}>
      <div style={{maxWidth:520}}>

        {/* Header */}
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:6}}>
          <div>
            <h2 style={{fontSize:16,fontWeight:700,color:th.textPrimary,margin:0}}>Task Groups</h2>
            <p style={{fontSize:12,color:th.textMuted,marginTop:3,marginBottom:0}}>
              Reorder, rename or remove groups. Tasks move with their group.
            </p>
          </div>
          <button onClick={()=>save()}
            style={{
              padding:"8px 18px",borderRadius:9,border:"none",
              background:dirty?th.accent:th.border,
              color:dirty?"#fff":th.textMuted,
              cursor:dirty?"pointer":"default",
              fontSize:12,fontWeight:600,
              display:"flex",alignItems:"center",gap:6,flexShrink:0,
              transition:"all .15s",
              boxShadow:dirty?`0 2px 8px ${th.accent}44`:"none",
            }}>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            {dirty?"Save Changes":"Saved"}
          </button>
        </div>

        {dirty&&(
          <div style={{fontSize:11,color:th.accent,background:th.accent+"12",border:`1px solid ${th.accent}30`,
            borderRadius:7,padding:"5px 12px",marginBottom:16,display:"inline-flex",alignItems:"center",gap:8}}>
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            Unsaved changes
            <button onClick={resetGroups}
              style={{background:"none",border:`1px solid ${th.accent}40`,borderRadius:5,
                color:th.accent,cursor:"pointer",fontSize:10,fontWeight:600,padding:"1px 8px",lineHeight:"16px"}}>
              Reset
            </button>
          </div>
        )}

        {/* Group list */}
        <div style={{display:"flex",flexDirection:"column",gap:6,marginBottom:20,marginTop:dirty?0:16}}>
          {groups.map((g,i)=>{
            const count=taskCounts[g]||0;
            const isEditing=editing?.idx===i;
            return(
              <React.Fragment key={i}>
              <div style={{
                display:"flex",alignItems:"center",gap:10,
                padding:"10px 14px",borderRadius:12,
                border:`1px solid ${isEditing?th.accent:th.border}`,
                background:isEditing?th.accent+"08":th.night?"rgba(255,255,255,0.025)":th.panelBg||"#f9fafb",
                transition:"all .12s",
              }}>
                {/* Drag/reorder arrows */}
                <div style={{display:"flex",flexDirection:"column",gap:2,flexShrink:0}}>
                  <button onClick={()=>move(i,-1)} className="btn-ghost"
                    style={{background:"none",border:"none",color:i===0?th.textFaint:th.textMuted,
                      cursor:i===0?"not-allowed":"pointer",fontSize:9,padding:"1px 4px",lineHeight:1,borderRadius:3}}
                    disabled={i===0}>
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="18 15 12 9 6 15"/></svg>
                  </button>
                  <button onClick={()=>move(i,1)} className="btn-ghost"
                    style={{background:"none",border:"none",color:i===groups.length-1?th.textFaint:th.textMuted,
                      cursor:i===groups.length-1?"not-allowed":"pointer",fontSize:9,padding:"1px 4px",lineHeight:1,borderRadius:3}}
                    disabled={i===groups.length-1}>
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
                  </button>
                </div>

                {/* Group icon */}
                <div style={{width:32,height:32,borderRadius:9,flexShrink:0,
                  background:th.accent+"15",display:"flex",alignItems:"center",justifyContent:"center"}}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={th.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>
                  </svg>
                </div>

                {/* Name — inline editable */}
                <div style={{flex:1,minWidth:0}}>
                  {isEditing
                    ?<input autoFocus value={editing.value}
                        onChange={e=>setEditing(v=>({...v,value:e.target.value}))}
                        onBlur={()=>commitEdit(i)}
                        onKeyDown={e=>{if(e.key==="Enter")commitEdit(i);if(e.key==="Escape")setEditing(null);}}
                        style={{...tIS,width:"100%",height:30,fontSize:13,padding:"4px 8px"}}/>
                    :<div style={{display:"flex",alignItems:"center",gap:8}}>
                        <span style={{fontSize:13,color:th.textPrimary,fontWeight:600,
                          overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>
                          {g}
                        </span>
                        {count>0&&(
                          <span style={{fontSize:10,fontWeight:600,color:th.textFaint,
                            background:th.night?"rgba(255,255,255,0.07)":th.border,
                            padding:"1px 7px",borderRadius:10,flexShrink:0,whiteSpace:"nowrap"}}>
                            {count} task{count!==1?"s":""}
                          </span>
                        )}
                      </div>
                  }
                </div>

                {/* Edit button */}
                {!isEditing&&(
                  <button onClick={()=>setEditing({idx:i,value:g})} className="btn-ghost"
                    title="Rename group"
                    style={{background:"none",border:`1px solid ${th.border}`,color:th.textMuted,
                      cursor:"pointer",fontSize:11,padding:"4px 9px",borderRadius:7,flexShrink:0,
                      display:"flex",alignItems:"center",gap:4}}>
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                    Rename
                  </button>
                )}
                {isEditing&&(
                  <button onClick={()=>commitEdit(i)}
                    style={{background:th.accent,border:"none",color:"#fff",
                      cursor:"pointer",fontSize:11,padding:"4px 10px",borderRadius:7,flexShrink:0,fontWeight:600}}>
                    Done
                  </button>
                )}

                {/* Remove button */}
                <button onClick={()=>removeGroup(i)} className="btn-ghost"
                  disabled={groups.length<=1}
                  title={groups.length<=1?"Need at least one group":"Remove group"}
                  style={{background:"none",border:`1px solid ${groups.length<=1?"transparent":"#fecaca"}`,
                    color:groups.length<=1?th.textFaint:"#ef4444",
                    cursor:groups.length<=1?"not-allowed":"pointer",
                    fontSize:11,padding:"4px 9px",borderRadius:7,flexShrink:0,
                    display:"flex",alignItems:"center",gap:4,
                    opacity:groups.length<=1?0.4:1}}>
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>
                  Remove
                </button>
              </div>

              {confirmRemove?.idx===i&&(
                <div style={{padding:"12px 16px",borderTop:`1px solid #fecaca`,
                  background:"#fef2f2",borderRadius:"0 0 12px 12px"}}>
                  <div style={{fontSize:12,fontWeight:600,color:"#dc2626",marginBottom:8}}>
                    Move {taskCounts[g]||0} task{(taskCounts[g]||0)!==1?"s":""} from "{g}" to:
                  </div>
                  <div style={{display:"flex",alignItems:"center",gap:8,flexWrap:"wrap"}}>
                    <select value={confirmRemove.moveTo}
                      onChange={e=>setConfirmRemove(v=>({...v,moveTo:e.target.value}))}
                      style={{...tIS,flex:1,minWidth:120,height:32,fontSize:12,background:"#fff"}}>
                      {groups.filter((_,gi)=>gi!==i).map(grp=>(
                        <option key={grp} value={grp}>{grp}</option>
                      ))}
                    </select>
                    <button onClick={confirmRemoveGroup}
                      style={{padding:"4px 14px",height:32,borderRadius:7,border:"none",
                        background:"#ef4444",color:"#fff",cursor:"pointer",
                        fontSize:12,fontWeight:600,flexShrink:0}}>
                      Confirm Remove
                    </button>
                    <button onClick={()=>setConfirmRemove(null)}
                      style={{padding:"4px 10px",height:32,borderRadius:7,
                        border:"1px solid #fecaca",background:"none",color:"#dc2626",
                        cursor:"pointer",fontSize:12,flexShrink:0}}>
                      Cancel
                    </button>
                  </div>
                </div>
              )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Add new group */}
        <div style={{borderRadius:12,border:`1px dashed ${th.border}`,
          background:th.night?"rgba(255,255,255,0.02)":"rgba(0,0,0,0.01)",
          padding:"16px"}}>
          <div style={{fontSize:11,fontWeight:700,color:th.textMuted,
            textTransform:"uppercase",letterSpacing:.7,marginBottom:12}}>
            Add New Group
          </div>
          <div style={{display:"flex",gap:8}}>
            <input value={newName} onChange={e=>setNewName(e.target.value)}
              placeholder="e.g. Design, Backend, Release…"
              onKeyDown={e=>e.key==="Enter"&&addGroup()}
              style={{...tIS,flex:1,height:36,fontSize:13}}/>
            <button onClick={addGroup}
              disabled={!newName.trim()||groups.includes(newName.trim())}
              style={{
                padding:"0 18px",height:36,borderRadius:8,border:"none",
                background:newName.trim()&&!groups.includes(newName.trim())?th.accent:th.border,
                color:"#fff",cursor:newName.trim()&&!groups.includes(newName.trim())?"pointer":"not-allowed",
                fontSize:12,fontWeight:600,flexShrink:0,
                transition:"background .15s",
              }}>
              + Add
            </button>
          </div>
          {newName.trim()&&groups.includes(newName.trim())&&(
            <div style={{fontSize:11,color:"#ef4444",marginTop:6}}>
              A group named "{newName.trim()}" already exists.
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

function ManageTypesInline({project,onUpdateProject}){
  const th=useTheme();
  const tIS=mkIS(th);
  const showToast=useToast();
  const [types,setTypes]=useState(project.taskTypes||["Epic","Story","Task","Subtask","Bug","Spike","Milestone"]);
  const [meta,setMeta]=useState(project.typeMeta||TYPE_META);
  const [newType,setNewType]=useState({name:"",icon:"🔧",color:"#3b82f6"});
  const [dirty,setDirty]=useState(false);

  const updateMeta=(name,key,val)=>{setMeta(m=>({...m,[name]:{...m[name],[key]:val}}));setDirty(true);};
  const resetTypes=()=>{setTypes(project.taskTypes||TASK_TYPES);setMeta(project.typeMeta||TYPE_META);setDirty(false);};
  const addType=()=>{
    const n=newType.name.trim();
    if(!n||types.includes(n))return;
    setTypes(t=>[...t,n]);
    setMeta(m=>({...m,[n]:{icon:newType.icon,color:newType.color}}));
    setNewType({name:"",icon:"🔧",color:"#3b82f6"});
    setDirty(true);
  };
  const [confirmRemoveType,setConfirmRemoveType]=useState(null); // {idx, moveTo}

  const removeType=(idx)=>{
    const name=types[idx];
    if(["Task","Epic","Story","Bug","Milestone"].includes(name))return;
    const hasTasks=collectAll(project.tasks||[]).some(t=>t.type===name);
    if(hasTasks){
      const defaultTarget=types.find((_,i)=>i!==idx&&!["Task","Epic","Story","Bug","Milestone"].includes(types[i]))||types.find((_,i)=>i!==idx)||"Task";
      setConfirmRemoveType({idx,moveTo:defaultTarget});
    } else {
      setTypes(t=>t.filter((_,i)=>i!==idx));
      setMeta(m=>{const next={...m};delete next[name];return next;});
      setDirty(true);
    }
  };

  const confirmRemoveTypeAction=()=>{
    if(!confirmRemoveType)return;
    const {idx,moveTo}=confirmRemoveType;
    const name=types[idx];
    // Move tasks from removed type to target type
    const moveTasks=(ts)=>ts.map(t=>({
      ...t,
      type:t.type===name?moveTo:t.type,
      children:moveTasks(t.children||[]),
    }));
    const newTasks=moveTasks(project.tasks||[]);
    const newTypes=types.filter((_,i)=>i!==idx);
    const newMeta={...meta};delete newMeta[name];
    setTypes(newTypes);
    setMeta(newMeta);
    setConfirmRemoveType(null);
    onUpdateProject({...project,taskTypes:newTypes,typeMeta:newMeta,tasks:newTasks});
    showToast(`Type removed, tasks moved to "${moveTo}"`,"success");
    setDirty(false);
  };
  const save=()=>{
    onUpdateProject({...project,taskTypes:types,typeMeta:meta});
    showToast("Task types saved","success");
    setDirty(false);
  };

  const ColorPicker=({value,onChange})=>(
    <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>
      {TYPE_COLORS.map(c=>(
        <button key={c} onClick={()=>onChange(c)}
          style={{
            width:22,height:22,borderRadius:6,background:c,flexShrink:0,
            border:`2px solid ${value===c?th.night?"#fff":c:"transparent"}`,
            outline:value===c?`2px solid ${c}`:"none",
            outlineOffset:2,cursor:"pointer",
            transform:value===c?"scale(1.15)":"scale(1)",
            transition:"all .1s",
          }}
          title={c}/>
      ))}
    </div>
  );

  return(
    <div style={{flex:1,overflowY:"auto",padding:"24px 28px",background:th.cardBg}}>
      <div style={{maxWidth:620}}>

        {/* Header */}
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:6}}>
          <div>
            <h2 style={{fontSize:16,fontWeight:700,color:th.textPrimary,margin:0}}>Task Types</h2>
            <p style={{fontSize:12,color:th.textMuted,marginTop:3,marginBottom:0}}>
              Customise the icon and colour for each task type in this project.
            </p>
          </div>
          <button onClick={save}
            style={{
              padding:"8px 18px",borderRadius:9,border:"none",
              background:dirty?th.accent:th.border,
              color:dirty?"#fff":th.textMuted,
              cursor:dirty?"pointer":"default",
              fontSize:12,fontWeight:600,
              display:"flex",alignItems:"center",gap:6,flexShrink:0,
              transition:"all .15s",
              boxShadow:dirty?`0 2px 8px ${th.accent}44`:"none",
            }}>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            {dirty?"Save Changes":"Saved"}
          </button>
        </div>

        {dirty&&(
          <div style={{fontSize:11,color:th.accent,background:th.accent+"12",border:`1px solid ${th.accent}30`,
            borderRadius:7,padding:"5px 12px",marginBottom:16,display:"inline-flex",alignItems:"center",gap:8}}>
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            Unsaved changes
            <button onClick={resetTypes}
              style={{background:"none",border:`1px solid ${th.accent}40`,borderRadius:5,
                color:th.accent,cursor:"pointer",fontSize:10,fontWeight:600,padding:"1px 8px",lineHeight:"16px"}}>
              Reset
            </button>
          </div>
        )}

        {/* Type cards */}
        <div style={{display:"flex",flexDirection:"column",gap:10,marginBottom:20,marginTop:dirty?0:16}}>
          {types.map((name,i)=>{
            const m=meta[name]||{icon:"✅",color:"#3b82f6"};
            const isCore=["Task","Epic","Story","Bug","Milestone"].includes(name);
            return(
              <div key={name+i} style={{
                borderRadius:12,border:`1px solid ${th.border}`,
                background:th.night?"rgba(255,255,255,0.025)":th.panelBg||"#f9fafb",
                overflow:"hidden",
              }}>
                {/* Card header: preview + name + core badge + remove */}
                <div style={{display:"flex",alignItems:"center",gap:10,padding:"12px 16px",
                  borderBottom:`1px solid ${th.border}44`}}>
                  {/* Live preview pill */}
                  <span style={{
                    display:"inline-flex",alignItems:"center",gap:4,
                    padding:"3px 10px",borderRadius:20,
                    fontSize:11,fontWeight:700,letterSpacing:.3,
                    background:m.color+"18",color:m.color,
                    border:`1px solid ${m.color}30`,
                    flexShrink:0,
                  }}>
                    {m.icon} {name}
                  </span>
                  {isCore&&(
                    <span style={{fontSize:9,fontWeight:700,color:th.textFaint,
                      background:th.border,padding:"2px 7px",borderRadius:10,
                      textTransform:"uppercase",letterSpacing:.5,flexShrink:0}}>core</span>
                  )}
                  <div style={{flex:1}}/>
                  <button onClick={()=>removeType(i)} disabled={isCore}
                    title={isCore?"Core types cannot be removed":"Remove type"}
                    style={{
                      background:"none",
                      border:isCore?"none":`1px solid #fecaca`,
                      borderRadius:7,
                      cursor:isCore?"not-allowed":"pointer",
                      color:isCore?th.textFaint:"#ef4444",
                      fontSize:11,fontWeight:600,
                      padding:"4px 9px",flexShrink:0,
                      display:"flex",alignItems:"center",gap:4,
                      opacity:isCore?0.35:1,
                      transition:"all .12s",
                    }}
                    className={isCore?"":"btn-ghost"}>
                    {!isCore&&(
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>
                    )}
                    {isCore?"Core":"Remove"}
                  </button>
                </div>

                {/* Card body: icon picker + color picker */}
                <div style={{padding:"12px 16px",display:"flex",flexDirection:"column",gap:12}}>
                  {/* Icon row */}
                  <div style={{display:"flex",alignItems:"center",gap:10}}>
                    <span style={{fontSize:11,fontWeight:600,color:th.textMuted,width:40,flexShrink:0}}>Icon</span>
                    <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>
                      {TYPE_ICONS.map(ic=>(
                        <button key={ic} onClick={()=>updateMeta(name,"icon",ic)}
                          style={{
                            width:30,height:30,borderRadius:7,fontSize:14,
                            background:m.icon===ic?m.color+"18":"none",
                            border:`1px solid ${m.icon===ic?m.color:th.border}`,
                            cursor:"pointer",display:"flex",alignItems:"center",
                            justifyContent:"center",transition:"all .1s",
                          }}>
                          {ic}
                        </button>
                      ))}
                    </div>
                  </div>
                  {/* Color row */}
                  <div style={{display:"flex",alignItems:"flex-start",gap:10}}>
                    <span style={{fontSize:11,fontWeight:600,color:th.textMuted,width:40,flexShrink:0,paddingTop:4}}>Color</span>
                    <ColorPicker value={m.color} onChange={c=>updateMeta(name,"color",c)}/>
                  </div>
                </div>

                {/* Move-tasks confirmation panel */}
                {confirmRemoveType?.idx===i&&(
                  <div style={{padding:"12px 16px",borderTop:`1px solid #fecaca`,
                    background:"#fef2f2",borderRadius:"0 0 12px 12px"}}>
                    <div style={{fontSize:12,fontWeight:600,color:"#dc2626",marginBottom:8}}>
                      Move tasks of type "{name}" to:
                    </div>
                    <div style={{display:"flex",alignItems:"center",gap:8,flexWrap:"wrap"}}>
                      <select value={confirmRemoveType.moveTo}
                        onChange={e=>setConfirmRemoveType(v=>({...v,moveTo:e.target.value}))}
                        style={{...tIS,flex:1,minWidth:120,height:32,fontSize:12,background:"#fff"}}>
                        {types.filter((_,ti)=>ti!==i).map(t=>(
                          <option key={t} value={t}>{(meta[t]||{icon:"✅"}).icon} {t}</option>
                        ))}
                      </select>
                      <button onClick={confirmRemoveTypeAction}
                        style={{padding:"4px 14px",height:32,borderRadius:7,border:"none",
                          background:"#ef4444",color:"#fff",cursor:"pointer",
                          fontSize:12,fontWeight:600,flexShrink:0}}>
                        Confirm Remove
                      </button>
                      <button onClick={()=>setConfirmRemoveType(null)}
                        style={{padding:"4px 10px",height:32,borderRadius:7,
                          border:"1px solid #fecaca",background:"none",color:"#dc2626",
                          cursor:"pointer",fontSize:12,flexShrink:0}}>
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Add new type */}
        <div style={{borderRadius:12,border:`1px solid ${th.border}`,
          background:th.night?"rgba(255,255,255,0.025)":th.panelBg||"#f9fafb",
          padding:"16px"}}>
          <div style={{fontSize:11,fontWeight:700,color:th.textMuted,
            textTransform:"uppercase",letterSpacing:.7,marginBottom:14}}>
            Add New Type
          </div>

          {/* Preview */}
          {newType.name.trim()&&(
            <div style={{marginBottom:12}}>
              <span style={{display:"inline-flex",alignItems:"center",gap:4,
                padding:"3px 10px",borderRadius:20,fontSize:11,fontWeight:700,
                background:newType.color+"18",color:newType.color,
                border:`1px solid ${newType.color}30`}}>
                {newType.icon} {newType.name.trim()}
              </span>
            </div>
          )}

          <div style={{display:"flex",flexDirection:"column",gap:12}}>
            {/* Name */}
            <div style={{display:"flex",alignItems:"center",gap:10}}>
              <span style={{fontSize:11,fontWeight:600,color:th.textMuted,width:40,flexShrink:0}}>Name</span>
              <input value={newType.name} onChange={e=>setNewType(v=>({...v,name:e.target.value}))}
                placeholder="e.g. Feature, Chore, Design…"
                onKeyDown={e=>e.key==="Enter"&&addType()}
                style={{...tIS,flex:1,height:34,fontSize:13}}/>
            </div>
            {/* Icon */}
            <div style={{display:"flex",alignItems:"center",gap:10}}>
              <span style={{fontSize:11,fontWeight:600,color:th.textMuted,width:40,flexShrink:0}}>Icon</span>
              <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>
                {TYPE_ICONS.map(ic=>(
                  <button key={ic} onClick={()=>setNewType(v=>({...v,icon:ic}))}
                    style={{
                      width:30,height:30,borderRadius:7,fontSize:14,
                      background:newType.icon===ic?newType.color+"18":"none",
                      border:`1px solid ${newType.icon===ic?newType.color:th.border}`,
                      cursor:"pointer",display:"flex",alignItems:"center",
                      justifyContent:"center",transition:"all .1s",
                    }}>
                    {ic}
                  </button>
                ))}
              </div>
            </div>
            {/* Color */}
            <div style={{display:"flex",alignItems:"flex-start",gap:10}}>
              <span style={{fontSize:11,fontWeight:600,color:th.textMuted,width:40,flexShrink:0,paddingTop:4}}>Color</span>
              <ColorPicker value={newType.color} onChange={c=>setNewType(v=>({...v,color:c}))}/>
            </div>
            {/* Add button */}
            <div style={{display:"flex",justifyContent:"flex-end"}}>
              <button onClick={addType}
                disabled={!newType.name.trim()||types.includes(newType.name.trim())}
                style={{
                  padding:"8px 20px",borderRadius:8,border:"none",
                  background:newType.name.trim()&&!types.includes(newType.name.trim())?newType.color:th.border,
                  color:"#fff",cursor:newType.name.trim()&&!types.includes(newType.name.trim())?"pointer":"not-allowed",
                  fontSize:12,fontWeight:600,
                  boxShadow:newType.name.trim()?`0 2px 6px ${newType.color}44`:"none",
                  transition:"all .15s",
                }}>
                + Add Type
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}