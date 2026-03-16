import { useState, useEffect, useMemo, useCallback, useRef, createContext, useContext } from "react";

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

const DARK = {
  night: true,
  accent:      "#60a5fa",
  accentLight: "#93c5fd",
  // root bg — outer wrapper
  rootBg:      "#12141a",
  // sidebar — gradient (unchanged)
  sidebarBg:   "#0d1f4e",
  sidebarGradient:"linear-gradient(180deg, #0d1f4e 0%, #1e3a8a 100%)",
  sidebarBorder: "#1e3a8a44",
  // main card / content area
  cardBg:      "#161820",
  cardBorder:  "#22242e",
  // topbar / toolbars
  barBg:       "#1a1c24",
  barBorder:   "#22242e",
  // panel / section bg
  panelBg:     "#1a1c24",
  panelBg2:    "#1e2028",
  // rows
  rowBg0:      "transparent",
  rowBg1:      "rgba(26,28,36,.25)",
  rowBg2:      "rgba(26,28,36,.35)",
  // text
  textPrimary: "#FFFFFF",
  textSub:     "#B8B5C7",
  textMuted:   "#8A8799",
  textFaint:   "#6C757D",
  // borders
  border:      "#22242e",
  borderSub:   "#2a2c38",
  // input
  inputBg:     "#1e2028",
  inputBorder: "#2a2c38",
  inputColor:  "#FFFFFF",
  // modal
  modalBg:     "#1a1c24",
  // group header
  groupBg:     "#1a1c2488",
  groupBg2:    "#1e202888",
  // gantt label col
  labelBg:     "#1a1c24",
  labelHeaderBg:"#1e2028",
  // member panel
  memberStatBg:"#1a1c24",
  // scrollbar
  scrollThumb: "#2a2c38",
  scrollHover: "#36384a",
  // hover classes
  rowHoverBg:  "rgba(96,165,250,0.08)",
  rowSelectedBg:"rgba(96,165,250,0.12)",
  rowSelectedBorder:"#2a2c38",
  btnGhostBg:  "rgba(255,255,255,0.08)",
  navItemHoverBg: "rgba(255,255,255,0.06)",
  navItemActiveBg: "#1e3a8a66",
  navItemActiveText: "#93c5fd",
  sidebarText:   "#FFFFFF",
  sidebarTextMuted:"#93c5fd",
  tooltipBg:     "#1a1c24",
  chipHoverBg:   "rgba(96,165,250,0.22)",
  focusOutline:  "#60a5fa",
};

const LIGHT = {
  night: false,
  accent:      "#4f6ee8",
  accentLight: "#3d5fd9",
  accentSoftBg:"rgba(79,110,232,0.08)",
  // root bg — soft blue-grey canvas (blueish)
  rootBg:      "#eef2f8",
  // sidebar — blue-indigo (stays dark in light mode)
  sidebarBg:   "#3d4a9e",
  sidebarGradient:"linear-gradient(180deg, #1e3a8a 0%, #60a5fa 100%)",
  sidebarBorder:"#4a5aae",
  // main card / surface
  cardBg:      "#ffffff",
  cardBorder:  "#e2e6f0",
  // topbar / toolbars — surface bg (blue-grey)
  barBg:       "#f0f4f8",
  barBorder:   "#e2e6f0",
  // panel / section bg
  panelBg:     "#f0f4f8",
  panelBg2:    "#f0f4f8",
  // rows
  rowBg0:      "transparent",
  rowBg1:      "#fafbfc",
  rowBg2:      "#fafbfc",
  // text
  textPrimary: "#111827",
  textSub:     "#6b7280",
  textMuted:   "#6b7280",
  textFaint:   "#9ca3af",
  // borders (blue-grey)
  border:      "#e2e6f0",
  borderSub:   "#c5cee0",
  // input
  inputBg:     "#ffffff",
  inputBorder: "#e2e6f0",
  inputColor:  "#111827",
  // modal
  modalBg:     "#ffffff",
  // group header / section header
  groupBg:     "#f0f4f8cc",
  groupBg2:    "#f0f4f8cc",
  labelBg:     "#f0f4f8",
  labelHeaderBg:"#f0f4f8",
  memberStatBg:"#f0f4f8",
  // scrollbar
  scrollThumb: "#c5cee0",
  scrollHover: "#9ca3af",
  scrollTrack: "#f0f4f8",
  // hover / selected
  rowHoverBg:  "#f8fafc",
  rowSelectedBg:"#eff6ff",
  rowSelectedBorder:"#bfdbfe",
  btnGhostBg:  "rgba(0,0,0,0.04)",
  navItemHoverBg: "rgba(255,255,255,0.12)",
  navItemActiveBg: "#4a5fd6",
  navItemActiveText: "#FFFFFF",
  sidebarText:   "#FFFFFF",
  sidebarTextMuted:"#b8c4ff",
  tooltipBg:     "#3d4a9e",
  chipHoverBg:   "rgba(79,110,232,0.22)",
  focusOutline:  "#4f6ee8",
};

// ─── STYLES ──────────────────────────────────────────────────────────────────
const G = ({th}) => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap');
    *{box-sizing:border-box;margin:0;padding:0;}
    html,body,#root{height:100%;min-height:100vh;}
    body{background:${th.rootBg};transition:background .25s;}
    ::-webkit-scrollbar{width:5px;height:5px;}
    ::-webkit-scrollbar-track{background:${th.scrollTrack||"transparent"};border-radius:8px;}
    ::-webkit-scrollbar-thumb{background:${th.scrollThumb};border-radius:8px;}
    ::-webkit-scrollbar-thumb:hover{background:${th.scrollHover};}
    .nav-item:hover{background:${th.navItemHoverBg}!important;border-radius:10px!important;}
    .nav-item.active{background:${th.navItemActiveBg}!important;border-radius:10px!important;}
    .row-hover:hover{background:${th.rowHoverBg}!important;}
    .btn-ghost:hover{background:${th.btnGhostBg}!important;border-radius:6px!important;}
    .task-bar:hover{filter:brightness(1.1);}
    input:focus,select:focus,textarea:focus{outline:2px solid ${th.focusOutline}!important;outline-offset:0;border-radius:7px!important;}
    .chip:hover{background:${th.chipHoverBg}!important;}
    @keyframes fadeIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
    @keyframes slideIn{from{opacity:0;transform:translateX(-10px)}to{opacity:1;transform:translateX(0)}}
    @keyframes tooltipIn{from{opacity:0;transform:translateX(-4px)}to{opacity:1;transform:translateX(0)}}
    .fade-in{animation:fadeIn .2s ease both;}
    .slide-in{animation:slideIn .16s ease both;}
    select option{background:${th.inputBg};}
    select{line-height:1.45!important;padding:6px 10px!important;min-height:32px!important;box-sizing:border-box!important;}
    .sidebar-wrap{transition:width .22s cubic-bezier(.4,0,.2,1);}
    .nav-tooltip{position:fixed;background:${th.tooltipBg};border:1px solid ${th.borderSub};border-radius:10px;padding:5px 10px;color:#e2e8f0;font-size:12px;font-weight:600;white-space:nowrap;pointer-events:none;z-index:9999;box-shadow:0 4px 20px rgba(0,0,0,.5);animation:tooltipIn .13s ease both;}
    .collapse-btn:hover{background:${th.btnGhostBg}!important;border-radius:6px!important;}
    .type-pill{display:inline-flex;align-items:center;gap:3px;padding:2px 7px;border-radius:10px;font-size:10px;font-weight:700;letter-spacing:.3px;text-transform:uppercase;border:1px solid;}
    /* ── Mobile / touch ── */
    *{-webkit-tap-highlight-color:transparent;}
    input,select,textarea,button{font-family:inherit;}
    .mobile-drawer-overlay{position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:200;backdrop-filter:blur(4px);}
    .mobile-drawer{position:fixed;left:0;top:0;bottom:0;z-index:201;transition:transform .25s cubic-bezier(.4,0,.2,1);}
    .mobile-bottom-bar{position:fixed;bottom:0;left:0;right:0;z-index:100;border-top:1px solid ${th.border};background:${th.barBg};display:flex;align-items:center;justify-content:space-around;padding:6px 0 max(6px,env(safe-area-inset-bottom));height:calc(56px + env(safe-area-inset-bottom));}
    @media(max-width:639px){
      .hide-mobile{display:none!important;}
      .modal-inner{width:calc(100vw - 24px)!important;max-width:100%!important;margin:12px!important;}
    }
    @media(min-width:640px) and (max-width:1023px){
      .hide-tablet{display:none!important;}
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
function mkItem(id,name,type,startDate,endDate,priority,status,assigneeId,group,deps=[],progress=0,desc="",children=[]){
  const duration=workingDaysBetween(startDate,endDate);
  return{id,name,type,startDate,endDate,duration,priority,status,assigneeId,group:group||"",
         dependencies:deps,progress,milestone:type==="Milestone",
         description:desc,createdAt:new Date().toISOString(),children};
}
function mkItemFromLegacy(id,name,type,startDay,workingDays,...rest){
  const startDate=toISO(new Date(BASE_DATE.getTime()+startDay*86400000));
  const endDate=addWorkingDays(startDate,Math.max(1,workingDays)-1);
  return mkItem(id,name,type,startDate,endDate,...rest);
}

const SEED_MEMBERS=[
  {id:"m1",name:"Alice Chen",  email:"alice@acme.com", role:"Admin",  avatar:"AC",color:"#4f6ee8"},
  {id:"m2",name:"Bob Martin",  email:"bob@acme.com",   role:"Member", avatar:"BM",color:"#3b82f6"},
  {id:"m3",name:"Carol Singh", email:"carol@acme.com", role:"Member", avatar:"CS",color:"#22c55e"},
  {id:"m4",name:"David Park",  email:"david@acme.com", role:"Viewer", avatar:"DP",color:"#f97316"},
  {id:"m5",name:"Eve Torres",  email:"eve@acme.com",   role:"Member", avatar:"ET",color:"#ec4899"},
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
  mkItemFromLegacy("t2","Design","Epic",7,9,"High","In Progress","m3","Design",["t1"],55,"UI/UX design phase",[
    mkItemFromLegacy("t2s1","UI/UX Design","Story",7,8,"High","In Progress","m3","Design",[],55,"",[
      mkItemFromLegacy("t2s1a","Wireframes — core screens","Task",7,3,"High","Done","m3","",[],100),
      mkItemFromLegacy("t2s1b","High-fidelity mockups","Task",10,3,"High","In Progress","m3","",[],60),
      mkItemFromLegacy("t2s1c","Prototype & user testing","Subtask",13,2,"Normal","To Do","m3","",[],0),
    ]),
    mkItemFromLegacy("t2s2","Design Review","Milestone",15,1,"Normal","To Do","m1","Design",["t2s1"],0),
  ]),
  mkItemFromLegacy("t3","Development","Epic",7,20,"Urgent","In Progress","m2","Development",["t1"],30,"",[
    mkItemFromLegacy("t3s1","Backend Architecture","Story",7,6,"Urgent","In Progress","m2","Development",[],40,"",[
      mkItemFromLegacy("t3s1a","Define DB schema","Task",7,2,"Urgent","Done","m2","",[],100),
      mkItemFromLegacy("t3s1b","Set up microservices","Task",9,2,"High","In Progress","m2","",[],50),
      mkItemFromLegacy("t3s1c","Auth service (JWT)","Subtask",11,2,"High","To Do","m2","",[],0),
    ]),
    mkItemFromLegacy("t3s2","Frontend Development","Story",13,10,"High","To Do","m3","Development",["t2s1"],0,"",[
      mkItemFromLegacy("t3s2a","Component library setup","Task",13,2,"Normal","To Do","m3","",[],0),
      mkItemFromLegacy("t3s2b","Dashboard screens","Task",15,4,"High","To Do","m3","",[],0),
      mkItemFromLegacy("t3s2c","Gantt chart UI","Spike",19,4,"High","To Do","m3","",[],0),
    ]),
    mkItemFromLegacy("t3s3","Login bug on Safari","Bug",20,2,"Urgent","To Do","m4","Development",[],0),
  ]),
  mkItemFromLegacy("t4","QA & Release","Epic",25,15,"Urgent","To Do","m4","QA",["t3"],0,"",[
    mkItemFromLegacy("t4s1","Testing","Story",25,8,"Urgent","To Do","m4","QA",[],0,"",[
      mkItemFromLegacy("t4s1a","Unit & integration tests","Task",25,4,"High","To Do","m4","",[],0),
      mkItemFromLegacy("t4s1b","E2E test suite","Task",29,3,"High","To Do","m4","",[],0),
    ]),
    mkItemFromLegacy("t4s2","Beta Release","Milestone",33,1,"Urgent","To Do","m1","QA",["t4s1"],0),
    mkItemFromLegacy("t4s3","UAT","Story",34,5,"High","To Do","m5","QA",["t4s2"],0,"",[
      mkItemFromLegacy("t4s3a","UAT sessions","Task",34,3,"High","To Do","m5","",[],0),
      mkItemFromLegacy("t4s3b","Bug triage & fixes","Bug",37,2,"Urgent","To Do","m4","",[],0),
    ]),
    mkItemFromLegacy("t4s4","Production Deployment","Milestone",39,1,"Urgent","To Do","m2","QA",["t4s3"],0),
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

// ─── TREE UTILS ───────────────────────────────────────────────────────────────
function uid(){return Math.random().toString(36).slice(2,9);}

function updateById(tasks,id,updater){
  return tasks.map(t=>{
    if(t.id===id)return updater(t);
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

// ─── MODAL WRAPPER ────────────────────────────────────────────────────────────
function Modal({onClose,children,footer,width=580}){
  const th=useTheme();
  const {isMobile}=useBreakpoint();
  return(
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.75)",display:"flex",alignItems:isMobile?"flex-end":"center",justifyContent:"center",zIndex:1000,backdropFilter:"blur(6px)",padding:isMobile?0:"12px"}} onClick={onClose}>
      <div className="fade-in"
        style={{background:th.modalBg,border:`1px solid ${th.borderSub}`,
          borderRadius:isMobile?"20px 20px 0 0":18,
          width:isMobile?"100%":Math.min(width,window.innerWidth-24),
          maxHeight:isMobile?"92dvh":"88vh",
          display:"flex",flexDirection:"column",
          boxShadow:"0 30px 80px rgba(0,0,0,.55)"}}
        onClick={e=>e.stopPropagation()}>
        {/* drag handle on mobile */}
        {isMobile&&<div style={{width:36,height:4,borderRadius:2,background:th.borderSub,margin:"10px auto 0",flexShrink:0}}/>}
        {/* scrollable content */}
        <div style={{overflowY:"auto",flex:1,padding:isMobile?"16px 16px 8px":"26px 26px 0",WebkitOverflowScrolling:"touch"}}>
          {children}
        </div>
        {/* sticky footer outside scroll */}
        {footer}
      </div>
    </div>
  );
}
function ModalHeader({title,icon,onClose}){
  const th=useTheme();
  return(
    <div style={{display:"flex",alignItems:"center",gap:9,marginBottom:18}}>
      {icon&&<span style={{fontSize:16}}>{icon}</span>}
      <h2 style={{color:th.textPrimary,fontSize:16,fontWeight:700,fontFamily:"'Plus Jakarta Sans',sans-serif",flex:1}}>{title}</h2>
      <button onClick={onClose} style={{background:"none",border:"none",color:th.textMuted,fontSize:17,cursor:"pointer",padding:"2px 5px",borderRadius:4}} className="btn-ghost">✕</button>
    </div>
  );
}
function Field({label,children}){
  const th=useTheme();
  return(
    <label style={{display:"flex",flexDirection:"column",gap:4}}>
      <span style={{color:th.textMuted,fontSize:10,fontWeight:600,textTransform:"uppercase",letterSpacing:.7}}>{label}</span>
      {children}
    </label>
  );
}
const mkIS=(th)=>({background:th.inputBg,border:`1px solid ${th.inputBorder}`,borderRadius:7,padding:"8px 10px",color:th.inputColor,fontSize:16,width:"100%"});
const mkSS=(th)=>({...mkIS(th),cursor:"pointer"});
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
function TaskFields({form,s,members,groups,showGroup,typeMeta}){
  const th=useTheme();
  const {isMobile}=useBreakpoint();
  const tIS=mkIS(th), tSS=mkSS(th);
  const meta=(typeMeta||TYPE_META)[form.type]||(typeMeta||TYPE_META).Task||TYPE_META.Task;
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
          <select style={tSS} value={form.status} onChange={e=>s("status",e.target.value)}>{STATUSES.map(x=><option key={x}>{x}</option>)}</select>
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
            if(form.endDate&&sd>form.endDate)s("endDate",addWorkingDays(sd,(form.duration||1)-1));
            else if(form.endDate)s("duration",workingDaysBetween(sd,form.endDate));
          }}/>
        </Field>
        <Field label="End Date">
          <input style={tIS} type="date" value={form.endDate||addWorkingDays(form.startDate||toISO(BASE_DATE),4)} onChange={e=>{
            const ed=e.target.value;
            s("endDate",ed);
            if(form.startDate)s("duration",workingDaysBetween(form.startDate,ed));
          }}/>
        </Field>
        <Field label="Duration (working days)">
          <span style={{color:th.textSub,fontSize:13}}>{workingDaysBetween(form.startDate||toISO(BASE_DATE),form.endDate||toISO(BASE_DATE))} days</span>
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
  const [open,setOpen]=useState(false);
  const [form,setForm]=useState({...child});
  const s=(k,v)=>setForm(f=>({...f,[k]:v}));
  const setType=(t)=>{s("type",t);s("milestone",t==="Milestone");};
  const meta=(typeMeta||TYPE_META)[form.type]||(typeMeta||TYPE_META).Task||TYPE_META.Task;
  const m=members.find(x=>x.id===child.assigneeId);
  return(
    <div style={{border:`1px solid ${th.borderSub}`,borderRadius:8,marginBottom:6,overflow:"hidden"}}>
      <div style={{display:"flex",alignItems:"center",gap:7,padding:"7px 10px",background:th.panelBg,cursor:"pointer"}} onClick={()=>setOpen(o=>!o)}>
        <span style={{color:th.textFaint,fontSize:9,width:10,flexShrink:0}}>{open?"▾":"▸"}</span>
        <TypePill type={form.type} typeMeta={typeMeta}/>
        <span style={{fontSize:12,color:th.textPrimary,flex:1,fontWeight:500,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{form.name||<em style={{color:th.textFaint}}>Untitled</em>}</span>
        <Badge label={form.status} color={COLORS_S[form.status]} bg={!th.night?STATUS_BG[form.status]:undefined}/>
        <Badge label={form.priority} color={COLORS_P[form.priority]}/>
        {m&&<Avatar name={m.avatar} color={m.color} size={18}/>}
        <button onClick={e=>{e.stopPropagation();onDelete();}} style={{background:"none",border:"none",color:th.textMuted,cursor:"pointer",fontSize:12,padding:"0 2px",marginLeft:2}} className="btn-ghost">✕</button>
      </div>
      {open&&(
        <div style={{padding:"12px 10px 10px",background:th.cardBg,borderTop:`1px solid ${th.borderSub}`}}>
          <div style={{marginBottom:10}}>
            <span style={{color:th.textMuted,fontSize:10,fontWeight:600,textTransform:"uppercase",letterSpacing:.7,display:"block",marginBottom:6}}>Type</span>
            <TypeSelector value={form.type} onChange={setType}/>
          </div>
          <TaskFields form={form} s={s} members={members} groups={[]} showGroup={false} typeMeta={typeMeta}/>
          <div style={{display:"flex",justifyContent:"flex-end",marginTop:10}}>
            <button onClick={()=>onSave(form)} style={{padding:"5px 14px",borderRadius:6,border:"none",background:meta.color,color:"#fff",cursor:"pointer",fontSize:11,fontWeight:700}}>Save</button>
          </div>
          {(child.children||[]).length>0&&(
            <div style={{marginTop:8,padding:"5px 8px",borderRadius:5,background:th.panelBg,display:"inline-flex",alignItems:"center",gap:5}}>
              <span style={{color:th.textMuted,fontSize:10}}>{child.children.length} nested child{child.children.length>1?"ren":""} — edit from the List view</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── INLINE ADD FORM (inside modal Children tab) ─────────────────────────────
function InlineAddForm({form,setForm,members,onSave,onCancel,accentColor}){
  const th=useTheme();
  const tIS=mkIS(th), tSS=mkSS(th);
  const s=(k,v)=>setForm(f=>({...f,[k]:v}));
  const setType=(t)=>{s("type",t);s("milestone",t==="Milestone");};
  return(
    <div style={{border:`1px solid ${accentColor}44`,borderRadius:8,padding:"12px",background:th.panelBg,marginBottom:8}}>
      <div style={{marginBottom:10}}>
        <span style={{color:th.textMuted,fontSize:10,fontWeight:600,textTransform:"uppercase",letterSpacing:.7,display:"block",marginBottom:6}}>Child Type</span>
        <TypeSelector value={form.type} onChange={setType}/>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:9,marginBottom:9}}>
        <label style={{gridColumn:"1/-1",display:"flex",flexDirection:"column",gap:4}}>
          <span style={{color:th.textMuted,fontSize:10,fontWeight:600,textTransform:"uppercase",letterSpacing:.7}}>Name *</span>
          <input style={{...tIS,fontSize:12}} value={form.name} onChange={e=>s("name",e.target.value)} placeholder={`${form.type} name…`} autoFocus/>
        </label>
        <Field label="Status"><select style={{...tSS,fontSize:12}} value={form.status} onChange={e=>s("status",e.target.value)}>{STATUSES.map(x=><option key={x}>{x}</option>)}</select></Field>
        <Field label="Priority"><select style={{...tSS,fontSize:12}} value={form.priority} onChange={e=>s("priority",e.target.value)}>{PRIORITIES.map(x=><option key={x}>{x}</option>)}</select></Field>
        <Field label="Assignee"><select style={{...tSS,fontSize:12}} value={form.assigneeId||""} onChange={e=>s("assigneeId",e.target.value)}><option value="">Unassigned</option>{members.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}</select></Field>
        <Field label="Start Date"><input style={{...tIS,fontSize:12}} type="date" value={form.startDate||toISO(BASE_DATE)} onChange={e=>{const sd=e.target.value;s("startDate",sd);if(form.endDate&&sd>form.endDate)s("endDate",addWorkingDays(sd,(form.duration||1)-1));else if(form.endDate)s("duration",workingDaysBetween(sd,form.endDate));}}/></Field>
        <Field label="End Date"><input style={{...tIS,fontSize:12}} type="date" value={form.endDate||addWorkingDays(form.startDate||toISO(BASE_DATE),4)} onChange={e=>{const ed=e.target.value;s("endDate",ed);if(form.startDate)s("duration",workingDaysBetween(form.startDate,ed));}}/></Field>
      </div>
      <div style={{display:"flex",gap:8,justifyContent:"flex-end"}}>
        <button onClick={onCancel} style={{padding:"5px 12px",borderRadius:6,border:`1px solid ${th.borderSub}`,background:"none",color:th.textMuted,cursor:"pointer",fontSize:12}}>Cancel</button>
        <button onClick={()=>{if(form.name.trim()){const f={...form};if(f.startDate){if(!f.endDate&&(f.duration!=null))f.endDate=addWorkingDays(f.startDate,Math.max(1,f.duration)-1);if(f.endDate)f.duration=workingDaysBetween(f.startDate,f.endDate);}onSave(f);}}} style={{padding:"5px 14px",borderRadius:6,border:"none",background:accentColor,color:"#fff",cursor:"pointer",fontSize:12,fontWeight:700}}>
          Add {form.type}
        </button>
      </div>
    </div>
  );
}

// ─── TASK MODAL — GENERIC FULL ────────────────────────────────────────────────
function TaskModal({task,parentType,members,groups,taskTypes,typeMeta,onSave,onDelete,onClose,onFormChange,defaultGroup}){
  const th=useTheme();
  const {isMobile}=useBreakpoint();
  const tMeta=typeMeta||TYPE_META;
  const tTypes=taskTypes||TASK_TYPES;
  const isNew=!task?.id;
  const defaultType=parentType?"Task":"Epic";
  const today=toISO(BASE_DATE);
  const blank={name:"",type:defaultType,description:"",startDate:today,endDate:addWorkingDays(today,4),priority:"Normal",
    status:"To Do",assigneeId:"",group:defaultGroup||groups[0]||"General",
    dependencies:[],progress:0,milestone:false,children:[]};
  const normTask=(t)=>{
    if(!t)return blank;
    if(t.startDate&&t.endDate)return {children:[],...t};
    const start=t.start??0; const dur=t.duration??1;
    const sd=toISO(new Date(BASE_DATE.getTime()+start*86400000));
    const ed=addWorkingDays(sd,Math.max(1,dur)-1);
    return {children:[],...t,startDate:sd,endDate:ed,duration:workingDaysBetween(sd,ed)};
  };
  const [form,setForm]=useState(isNew?blank:normTask(task));
  const [tab,setTab]=useState("details");
  const [addCF,setAddCF]=useState(null);
  useEffect(()=>{if(onFormChange&&form.startDate&&form.endDate)onFormChange({...form,id:task?.id});},[form,onFormChange,task?.id]);
  const handleClose=()=>{onFormChange?.(null);onClose();};
  const s=(k,v)=>setForm(f=>({...f,[k]:v}));
  const setType=(t)=>{s("type",t);s("milestone",t==="Milestone");};

  const meta=tMeta[form.type]||tMeta.Task||TYPE_META.Task;
  const childCount=(form.children||[]).length;
  const TABS=[{id:"details",label:"Details"},{id:"children",label:`Children (${childCount})`}];

  const saveChild=(cf)=>{const c={...cf,id:"t"+uid(),children:cf.children||[]};if(c.startDate&&c.endDate)c.duration=workingDaysBetween(c.startDate,c.endDate);s("children",[...(form.children||[]),c]);setAddCF(null);};
  const updateChild=(idx,upd)=>s("children",(form.children||[]).map((c,i)=>i===idx?{...c,...upd}:c));
  const deleteChild=(idx)=>s("children",(form.children||[]).filter((_,i)=>i!==idx));

  const Footer=(
    <div style={{display:"flex",justifyContent:"space-between",padding:isMobile?"12px 16px 20px":"14px 26px 20px",borderTop:`1px solid ${th.borderSub}`,flexShrink:0,background:th.modalBg,gap:8}}>
      {!isNew
        ?<button onClick={()=>{onDelete(task.id);handleClose();}}
            style={{padding:"10px 14px",borderRadius:9,border:"1px solid #ef444444",background:"#ef444411",color:"#ef4444",cursor:"pointer",fontSize:13,fontWeight:600,minHeight:44}}>
            🗑 Delete
          </button>
        :<div/>}
      <div style={{display:"flex",gap:9,marginLeft:"auto"}}>
        <button onClick={handleClose}
          style={{padding:"10px 16px",borderRadius:9,border:`1px solid ${th.borderSub}`,background:"none",color:th.textSub,cursor:"pointer",fontSize:13,minHeight:44}}>
          Cancel
        </button>
        <button disabled={!form.name.trim()} onClick={()=>{if(form.name.trim()){const f={...form};if(f.startDate){if(!f.endDate&&(f.duration!=null))f.endDate=addWorkingDays(f.startDate,Math.max(1,f.duration)-1);if(f.endDate)f.duration=workingDaysBetween(f.startDate,f.endDate);}onSave(f);handleClose();}}}
          style={{padding:"10px 22px",borderRadius:9,border:"none",background:form.name.trim()?meta.color:th.borderSub,color:"#fff",cursor:"pointer",fontSize:13,fontWeight:700,transition:"background .15s",minHeight:44}}>
          {isNew?"Create":"Save"}
        </button>
      </div>
    </div>
  );

  return(
    <Modal onClose={handleClose} width={660} footer={Footer}>
      {/* ── Header ── */}
      <div style={{display:"flex",alignItems:"center",gap:9,marginBottom:14}}>
        <span style={{fontSize:16}}>{meta.icon}</span>
        <h2 style={{color:th.textPrimary,fontSize:isMobile?14:16,fontWeight:700,fontFamily:"'Plus Jakarta Sans',sans-serif",flex:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>
          {isNew?(parentType?`Add child to ${parentType}`:"New Task"):`Edit — ${task.name}`}
        </h2>
        <button onClick={handleClose} style={{background:"none",border:"none",color:th.textMuted,fontSize:20,cursor:"pointer",padding:"2px 6px",borderRadius:4,flexShrink:0,minWidth:36,minHeight:36,display:"flex",alignItems:"center",justifyContent:"center"}} className="btn-ghost">✕</button>
      </div>

      {/* ── Type selector — scrollable row on mobile ── */}
      <div style={{marginBottom:14}}>
        <span style={{color:th.textMuted,fontSize:10,fontWeight:600,textTransform:"uppercase",letterSpacing:.7,display:"block",marginBottom:7}}>Task Type</span>
        <div style={{overflowX:"auto",WebkitOverflowScrolling:"touch",paddingBottom:4}}>
          <TypeSelector value={form.type} onChange={setType} taskTypes={tTypes} typeMeta={tMeta}/>
        </div>
      </div>

      {/* ── Tabs ── */}
      <div style={{display:"flex",borderBottom:`1px solid ${th.borderSub}`,marginBottom:14}}>
        {TABS.map(t=>(
          <button key={t.id} onClick={()=>setTab(t.id)}
            style={{padding:"8px 16px",border:"none",background:"none",cursor:"pointer",fontSize:12,
              fontWeight:tab===t.id?700:400,color:tab===t.id?th.textPrimary:th.textMuted,
              borderBottom:tab===t.id?`2px solid ${meta.color}`:"2px solid transparent",
              marginBottom:-1,transition:"color .12s",minHeight:40}}>
            {t.label}
          </button>
        ))}
      </div>

      {tab==="details"&&(
        <TaskFields form={form} s={s} members={members} groups={groups} showGroup={!parentType} typeMeta={tMeta}/>
      )}

      {tab==="children"&&(
        <div>
          <div style={{display:"flex",alignItems:"center",marginBottom:12,gap:10}}>
            <p style={{flex:1,color:th.textMuted,fontSize:12,lineHeight:1.5}}>
              Add child items of <strong style={{color:meta.color}}>{form.type}</strong>.
            </p>
            <button onClick={()=>{const sd=form.startDate||toISO(BASE_DATE);setAddCF({name:"",type:"Task",description:"",startDate:sd,endDate:addWorkingDays(sd,2),priority:"Normal",status:"To Do",assigneeId:"",dependencies:[],progress:0,milestone:false,children:[]});}}
              style={{padding:"8px 12px",borderRadius:6,border:"1px solid "+meta.color+"44",background:meta.color+"11",color:meta.color,cursor:"pointer",fontSize:11,fontWeight:700,flexShrink:0,minHeight:36}}>
              + Add Child
            </button>
          </div>
          <div>
            {childCount===0&&!addCF&&(
              <div style={{textAlign:"center",padding:"28px 0",color:th.textFaint}}>
                <div style={{fontSize:26,marginBottom:6}}>{meta.icon}</div>
                <div style={{color:th.textMuted,fontSize:12}}>No children yet</div>
              </div>
            )}
            {(form.children||[]).map((child,ci)=>(
              <ChildRow key={child.id||ci} child={child} members={members}
                onSave={upd=>updateChild(ci,upd)} onDelete={()=>deleteChild(ci)} typeMeta={tMeta}/>
            ))}
            {addCF&&(
              <InlineAddForm form={addCF} setForm={setAddCF} members={members} groups={groups}
                onSave={saveChild} onCancel={()=>setAddCF(null)} accentColor={meta.color}/>
            )}
          </div>
        </div>
      )}

      {/* bottom padding so content clears the footer */}
      <div style={{height:8}}/>
    </Modal>
  );
}

// ─── PROJECT MODAL ────────────────────────────────────────────────────────────
function AddProjectModal({onSave,onClose}){
  const th=useTheme();
  const tIS=mkIS(th);
  const [form,setForm]=useState({name:"",description:"",color:PROJECT_COLORS[0],icon:PROJECT_ICONS[0]});
  const s=(k,v)=>setForm(f=>({...f,[k]:v}));
  const footer=(
    <div style={{display:"flex",gap:9,justifyContent:"flex-end",padding:"12px 16px 20px",borderTop:`1px solid ${th.borderSub}`,flexShrink:0,background:th.modalBg}}>
      <button onClick={onClose} style={{padding:"10px 16px",borderRadius:9,border:`1px solid ${th.borderSub}`,background:"none",color:th.textSub,cursor:"pointer",fontSize:13,minHeight:44}}>Cancel</button>
      <button disabled={!form.name.trim()} onClick={()=>{if(form.name.trim()){onSave({id:"p"+uid(),...form,members:["m1"],tasks:[],groups:["General"],taskTypes:[],typeMeta:{},createdAt:new Date().toISOString()});onClose();}}}
        style={{padding:"10px 20px",borderRadius:9,border:"none",background:form.name.trim()?th.accent:th.borderSub,color:"#fff",cursor:form.name.trim()?"pointer":"not-allowed",fontSize:13,fontWeight:600,minHeight:44}}>
        Create Project
      </button>
    </div>
  );
  return(
    <Modal onClose={onClose} width={460} footer={footer}>
      <ModalHeader title="Create New Project" icon="🚀" onClose={onClose}/>
      <div style={{display:"flex",flexDirection:"column",gap:14,paddingBottom:8}}>
        <Field label="Project Name"><input style={tIS} value={form.name} onChange={e=>s("name",e.target.value)} placeholder="e.g. Project Atlas" autoFocus/></Field>
        <Field label="Description"><textarea style={{...tIS,height:64,resize:"none"}} value={form.description} onChange={e=>s("description",e.target.value)} placeholder="What is this project about?"/></Field>
        <Field label="Icon"><div style={{display:"flex",gap:7,flexWrap:"wrap"}}>{PROJECT_ICONS.map(ic=><button key={ic} onClick={()=>s("icon",ic)} style={{width:38,height:38,borderRadius:7,border:`2px solid ${form.icon===ic?th.accent:th.borderSub}`,background:form.icon===ic?th.accent+"22":th.inputBg,fontSize:18,cursor:"pointer"}}>{ic}</button>)}</div></Field>
        <Field label="Color"><div style={{display:"flex",gap:7,flexWrap:"wrap"}}>{PROJECT_COLORS.map(c=><button key={c} onClick={()=>s("color",c)} style={{width:30,height:30,borderRadius:"50%",background:c,border:`3px solid ${form.color===c?"#fff":"transparent"}`,cursor:"pointer"}}/>)}</div></Field>
      </div>
    </Modal>
  );
}

// ─── MEMBER MODAL ─────────────────────────────────────────────────────────────
function MemberModal({member,onSave,onClose}){
  const th=useTheme();
  const tIS=mkIS(th), tSS=mkSS(th);
  const [form,setForm]=useState(member||{id:"m"+uid(),name:"",email:"",role:"Member",avatar:"",color:PROJECT_COLORS[Math.floor(Math.random()*PROJECT_COLORS.length)]});
  const s=(k,v)=>setForm(f=>({...f,[k]:v}));
  useEffect(()=>{if(!member&&form.name)s("avatar",form.name.split(" ").map(w=>w[0]).join("").slice(0,2).toUpperCase());},[form.name]);
  const footer=(
    <div style={{display:"flex",gap:9,justifyContent:"flex-end",padding:"12px 16px 20px",borderTop:`1px solid ${th.borderSub}`,flexShrink:0,background:th.modalBg}}>
      <button onClick={onClose} style={{padding:"10px 16px",borderRadius:9,border:`1px solid ${th.borderSub}`,background:"none",color:th.textSub,cursor:"pointer",fontSize:13,minHeight:44}}>Cancel</button>
      <button type="button" disabled={!form.name.trim()||!form.email.trim()} onClick={()=>{if(form.name.trim()&&form.email.trim()){onSave(form);onClose();}}}
        style={{padding:"10px 20px",borderRadius:9,border:"none",background:th.accent,color:"#fff",cursor:"pointer",fontSize:13,fontWeight:700,minHeight:44}}>
        {member?"Save":"Add"}
      </button>
    </div>
  );
  return(
    <Modal onClose={onClose} width={400} footer={footer}>
      <ModalHeader title={member?"Edit Member":"Add Member"} icon="👤" onClose={onClose}/>
      <div style={{display:"flex",flexDirection:"column",gap:13,paddingBottom:8}}>
        <Field label="Full Name"><input style={tIS} value={form.name} onChange={e=>s("name",e.target.value)} placeholder="Jane Doe" autoFocus/></Field>
        <Field label="Email"><input style={tIS} type="email" value={form.email} onChange={e=>s("email",e.target.value)} placeholder="jane@company.com"/></Field>
        <Field label="Role"><select style={tSS} value={form.role} onChange={e=>s("role",e.target.value)}>{["Admin","Member","Viewer"].map(r=><option key={r}>{r}</option>)}</select></Field>
        <Field label="Color"><div style={{display:"flex",gap:8,flexWrap:"wrap"}}>{PROJECT_COLORS.map(c=><button key={c} onClick={()=>s("color",c)} style={{width:30,height:30,borderRadius:"50%",background:c,border:`3px solid ${form.color===c?"#fff":"transparent"}`,cursor:"pointer"}}/>)}</div></Field>
      </div>
    </Modal>
  );
}

// ─── NAV TOOLTIP HOOK ─────────────────────────────────────────────────────────
function useNavTooltip(){
  const [tip,setTip]=useState(null);
  const show=(e,label)=>{const r=e.currentTarget.getBoundingClientRect();setTip({label,top:r.top+r.height/2,left:r.right+8});};
  const hide=()=>setTip(null);
  const Tooltip=tip?<div className="nav-tooltip" style={{top:tip.top-13,left:tip.left}}>{tip.label}</div>:null;
  return{show,hide,Tooltip};
}

// ─── SIDEBAR ─────────────────────────────────────────────────────────────────
function Sidebar({projects,activeProject,setActiveProject,activePage,setActivePage,onAddProject,navCollapsed,setNavCollapsed,onManageGroups,onManageTypes}){
  const th=useTheme();
  const {isMobile,isTablet}=useBreakpoint();
  const {show,hide,Tooltip}=useNavTooltip();
  const isSmall=isMobile||isTablet;
  const c=isSmall?false:navCollapsed; // collapsed icon-only mode (desktop only)
  const W=isSmall?Math.min(280,window.innerWidth-48):c?52:SIDEBAR_W;
  const boxShadow=th.night?"4px 0 24px rgba(0,0,0,.35)":"4px 0 24px rgba(0,0,0,.08)";

  // 4 primary view pages shown directly in sidebar
  const NAV=[
    {id:"tasks",  icon:"☰",  label:"List"},
    {id:"split",  icon:"⧉",  label:"Split View"},
    {id:"gantt",  icon:"📊", label:"Gantt"},
    {id:"members",icon:"👥", label:"Members"},
  ];

  const closeMobile=()=>{if(isSmall)setNavCollapsed(true);};
  const go=(pageId)=>{if(activeProject)setActivePage(pageId);closeMobile();};

  const sidebarContent=(
    <div className="sidebar-wrap" style={{width:W,flex:1,minHeight:"100%",background:th.sidebarGradient||th.sidebarBg,display:"flex",flexDirection:"column",flexShrink:0,overflow:"hidden",borderRadius:isSmall?0:14,boxShadow,transition:"border-color .25s"}}>

      {/* ── Header ── */}
      <div style={{padding:c?"11px 0":"11px 13px",borderBottom:`1px solid ${th.sidebarBorder}`,display:"flex",alignItems:"center",gap:9,justifyContent:c?"center":"flex-start",flexShrink:0,minHeight:50}}>
        <div style={{width:27,height:27,borderRadius:7,background:`linear-gradient(135deg,${th.accent},#3b82f6)`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,cursor:"pointer",flexShrink:0}}
          onClick={()=>isSmall?closeMobile():setNavCollapsed(v=>!v)}
          onMouseEnter={e=>c&&show(e,"FlowGantt")} onMouseLeave={hide}>⚡</div>
        {!c&&<span style={{fontFamily:"'Plus Jakarta Sans',sans-serif",fontWeight:800,fontSize:14,color:th.sidebarText,letterSpacing:-.3,flex:1}}>FlowGantt</span>}
        {!c&&<button onClick={()=>isSmall?closeMobile():setNavCollapsed(true)} className="collapse-btn"
          style={{background:"none",border:"none",color:th.sidebarTextMuted,cursor:"pointer",padding:"2px 5px",borderRadius:5,fontSize:isSmall?16:12,lineHeight:1}}>
          {isSmall?"✕":"«"}
        </button>}
      </div>

      {/* ── Project selector ── */}
      <div style={{padding:c?"6px 5px":"6px 8px",borderBottom:`1px solid ${th.sidebarBorder}`,flexShrink:0}}>
        {!c&&<div style={{fontSize:9,fontWeight:700,color:th.sidebarTextMuted,textTransform:"uppercase",letterSpacing:1,marginBottom:4,paddingLeft:2}}>Project</div>}
        <div style={{display:"flex",flexDirection:"column",gap:1}}>
          {projects.map(p=>{
            const isAct=activeProject?.id===p.id;
            return(
              <div key={p.id} className={`nav-item${isAct?" active":""}`}
                style={{display:"flex",alignItems:"center",gap:c?0:8,padding:c?"6px 0":"5px 7px",borderRadius:8,cursor:"pointer",justifyContent:c?"center":"flex-start",position:"relative"}}
                onClick={()=>{setActiveProject(p);closeMobile();}}
                onMouseEnter={e=>c&&show(e,p.name)} onMouseLeave={hide}>
                <span style={{fontSize:15,flexShrink:0}}>{p.icon}</span>
                {!c&&<span style={{flex:1,fontSize:12,fontWeight:600,color:th.sidebarText,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{p.name}</span>}
                {c&&isAct&&<span style={{position:"absolute",right:3,top:"50%",transform:"translateY(-50%)",width:3,height:3,borderRadius:"50%",background:th.accent}}/>}
              </div>
            );
          })}
          <button onClick={()=>{onAddProject();closeMobile();}} className="btn-ghost"
            style={{display:"flex",alignItems:"center",gap:c?0:7,padding:c?"5px 0":"4px 7px",borderRadius:7,cursor:"pointer",border:"none",background:"none",justifyContent:c?"center":"flex-start",width:"100%"}}
            onMouseEnter={e=>c&&show(e,"Add Project")} onMouseLeave={hide}>
            <span style={{width:18,height:18,borderRadius:5,border:`1.5px dashed ${th.sidebarTextMuted}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,color:th.sidebarTextMuted,flexShrink:0}}>+</span>
            {!c&&<span style={{fontSize:11,color:th.sidebarTextMuted,fontWeight:500}}>Add Project</span>}
          </button>
        </div>
      </div>

      {/* ── Main nav: 4 view pages ── */}
      <div style={{flex:1,overflowY:"auto",padding:c?"6px 5px":"6px 8px"}}>
        {!c&&<div style={{fontSize:9,fontWeight:700,color:th.sidebarTextMuted,textTransform:"uppercase",letterSpacing:1,marginBottom:4,paddingLeft:2}}>Views</div>}
        {c&&<div style={{height:6}}/>}
        {NAV.map(pg=>{
          const active=activePage===pg.id&&!!activeProject;
          return(
            <div key={pg.id} className={`nav-item${active?" active":""}`}
              style={{display:"flex",alignItems:"center",gap:c?0:9,padding:c?"7px 0":"7px 9px",borderRadius:10,cursor:"pointer",marginBottom:2,justifyContent:c?"center":"flex-start",position:"relative"}}
              onClick={()=>go(pg.id)}
              onMouseEnter={e=>c&&show(e,pg.label)} onMouseLeave={hide}>
              <span style={{fontSize:15,flexShrink:0}}>{pg.icon}</span>
              {!c&&<span style={{fontSize:12,fontWeight:active?700:500,color:active?th.navItemActiveText:th.sidebarText,flex:1}}>{pg.label}</span>}
              {!c&&active&&<span style={{width:6,height:6,borderRadius:"50%",background:th.navItemActiveText,flexShrink:0}}/>}
            </div>
          );
        })}

        {/* Divider + utility actions */}
        {!c&&activeProject&&(
          <div style={{marginTop:8,paddingTop:8,borderTop:`1px solid ${th.sidebarBorder}33`}}>
            <div style={{fontSize:9,fontWeight:700,color:th.sidebarTextMuted,textTransform:"uppercase",letterSpacing:1,marginBottom:4,paddingLeft:2}}>Manage</div>
            {[{label:"📂 Groups",fn:onManageGroups},{label:"🏷️ Types",fn:onManageTypes}].map(({label,fn})=>(
              <div key={label} className="nav-item"
                style={{display:"flex",alignItems:"center",gap:9,padding:"6px 9px",borderRadius:8,cursor:"pointer",marginBottom:1}}
                onClick={()=>{fn&&fn();closeMobile();}}>
                <span style={{fontSize:11,color:th.sidebarTextMuted,fontWeight:500}}>{label}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Footer user ── */}
      <div style={{borderTop:`1px solid ${th.sidebarBorder}`,padding:c?"9px 0":"9px 11px",display:"flex",alignItems:"center",gap:c?0:7,justifyContent:c?"center":"flex-start",flexShrink:0}}>
        <Avatar name="AC" color={th.accent} size={26} {...(c?{onMouseEnter:e=>show(e,"Alice Chen · Admin"),onMouseLeave:hide}:{})}/>
        {!c&&<><div style={{flex:1,overflow:"hidden"}}><div style={{color:th.sidebarText,fontSize:11,fontWeight:600,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>Alice Chen</div><div style={{color:th.sidebarTextMuted,fontSize:9}}>Admin</div></div><span style={{color:th.sidebarTextMuted,fontSize:11,cursor:"pointer"}}>⚙</span></>}
      </div>
    </div>
  );

  if(isSmall){
    return(
      <>
        {Tooltip}
        {!navCollapsed&&<div className="mobile-drawer-overlay" onClick={closeMobile}/>}
        <div className="mobile-drawer" style={{transform:navCollapsed?"translateX(-100%)":"translateX(0)",width:W}}>
          {sidebarContent}
        </div>
      </>
    );
  }
  return <div style={{display:"flex",alignSelf:"stretch",flexShrink:0}}>{Tooltip}{sidebarContent}</div>;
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
const TYPE_COLORS=["#1d4ed8","#6d28d9","#047857","#334155","#b91c1c","#b45309","#9d174d","#0369a1","#065f46","#7c2d12","#4f46e5","#0f766e"];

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
function TaskListView({project,members,onUpdateProject}){
  const th=useTheme();
  const tIS=mkIS(th), tSS=mkSS(th);
  const [search,setSearch]=useState("");
  const [filterS,setFilterS]=useState("All");
  const [filterP,setFilterP]=useState("All");
  const [filterType,setFilterType]=useState("All");
  const [filterAssignee,setFilterAssignee]=useState("All");
  const [collapsed,setCollapsed]=useState({});  // group collapse state — empty = all open
  // Pre-expand all tasks that have children so the view is fully expanded by default
  const [expanded,setExpanded]=useState(()=>{
    const ids=collectAll(project.tasks).filter(t=>(t.children||[]).length>0).map(t=>t.id);
    return Object.fromEntries(ids.map(id=>[id,true]));
  });
  const [modal,setModal]=useState(null);
  const groups=useMemo(()=>project.groups||[...new Set(project.tasks.map(t=>t.group).filter(Boolean)),"General"],[project.groups,project.tasks]);
  const taskTypes=project.taskTypes||TASK_TYPES;
  const typeMeta=project.typeMeta||TYPE_META;
  const memberMap=useMemo(()=>{const m={};members.forEach(x=>m[x.id]=x);return m;},[members]);

  const matchTask=(t)=>{
    if(search&&!t.name.toLowerCase().includes(search.toLowerCase()))return false;
    if(filterS!=="All"&&t.status!==filterS)return false;
    if(filterP!=="All"&&t.priority!==filterP)return false;
    if(filterType!=="All"&&t.type!==filterType)return false;
    if(filterAssignee!=="All"&&t.assigneeId!==filterAssignee)return false;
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
    const hasFilter=search||filterS!=="All"||filterP!=="All"||filterType!=="All"||filterAssignee!=="All";
    return hasFilter?filterTree(project.tasks):project.tasks;
  },[project.tasks,search,filterS,filterP,filterType,filterAssignee]);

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

  const saveTask=(form,parentId)=>{
    let tasks;
    if(modal.mode==="edit") tasks=updateById(project.tasks,form.id,()=>({...form}));
    else if(modal.mode==="newChild"&&parentId) tasks=addChild(project.tasks,parentId,{...form,id:"t"+uid()});
    else tasks=[...project.tasks,{...form,id:"t"+uid()}];
    const updGroups=form.group&&!groups.includes(form.group)?[...groups,form.group]:groups;
    onUpdateProject({...project,tasks,groups:updGroups});
  };
  const deleteTask=(id)=>onUpdateProject({...project,tasks:deleteById(project.tasks,id)});
  const toggleExpand=(id)=>setExpanded(e=>({...e,[id]:!e[id]}));

  const COL="30px 1fr 100px 82px 106px 72px 30px";
  const mobileCOL="1fr 80px 28px";

  const renderRows=(tasks,depth=0)=>tasks.map(t=>{
    const meta=(typeMeta||TYPE_META)[t.type]||(typeMeta||TYPE_META).Task||TYPE_META.Task;
    const m=memberMap[t.assigneeId];
    const hasKids=(t.children||[]).length>0;
    const isExp=expanded[t.id];
    const pl=14+depth*18;
    const doneSubs=(t.children||[]).filter(c=>c.status==="Done").length;
    return(
      <div key={t.id}>
        <div className="row-hover"
          style={{display:"grid",gridTemplateColumns:isMobile?mobileCOL:COL,padding:`0 14px 0 ${pl}px`,minHeight:36,alignItems:"center",
            borderBottom:`1px solid ${th.border}22`,gap:7,
            background:depth===0?th.rowBg0:depth===1?th.rowBg1:th.rowBg2}}>
          {isMobile?(
            <>
              <div style={{display:"flex",alignItems:"center",gap:5,overflow:"hidden",cursor:"pointer"}} onClick={()=>setModal({mode:"edit",task:t})}>
                {hasKids?<span onClick={e=>{e.stopPropagation();toggleExpand(t.id);}} style={{color:meta.color,fontSize:9,cursor:"pointer",userSelect:"none",flexShrink:0}}>{isExp?"▾":"▸"}</span>:<span style={{width:9}}/>}
                <span style={{fontSize:11,flexShrink:0}}>{meta.icon}</span>
                <span style={{fontSize:12,color:depth===0?th.textPrimary:th.textSub,fontWeight:depth===0?600:400,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{t.name}</span>
              </div>
              <div><Badge label={t.status} color={COLORS_S[t.status]} bg={!th.night?STATUS_BG[t.status]:undefined}/></div>
              <button onClick={()=>setModal({mode:"newChild",parentId:t.id,parentType:t.type})} className="btn-ghost" style={{background:"none",border:"none",color:th.textFaint,cursor:"pointer",fontSize:12,padding:"2px",borderRadius:3,lineHeight:1}}>+</button>
            </>
          ):(
            <>
              <div style={{display:"flex",alignItems:"center",justifyContent:"flex-end",gap:2}}>
                {hasKids?<span onClick={()=>toggleExpand(t.id)} style={{color:meta.color,fontSize:9,cursor:"pointer",userSelect:"none",flexShrink:0}}>{isExp?"▾":"▸"}</span>:<span style={{width:10}}/>}
                <span style={{fontSize:11,flexShrink:0}}>{meta.icon}</span>
              </div>
              <div style={{display:"flex",alignItems:"center",gap:6,overflow:"hidden",cursor:"pointer"}} onClick={()=>setModal({mode:"edit",task:t})}>
                <span style={{fontSize:12,color:depth===0?th.textPrimary:th.textSub,fontWeight:depth===0?600:400,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{t.name}</span>
                {depth===0&&<TypePill type={t.type} typeMeta={typeMeta}/>}
                {hasKids&&<span style={{color:th.textFaint,fontSize:9,background:th.border,padding:"1px 5px",borderRadius:8,flexShrink:0,whiteSpace:"nowrap"}}>{doneSubs}/{(t.children||[]).length}</span>}
              </div>
              <div><Badge label={t.status} color={COLORS_S[t.status]} bg={!th.night?STATUS_BG[t.status]:undefined}/></div>
              <div><Badge label={t.priority} color={COLORS_P[t.priority]}/></div>
              <div>{m?<div style={{display:"flex",alignItems:"center",gap:5}}><Avatar name={m.avatar} color={m.color} size={18}/><span style={{color:th.textSub,fontSize:10,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",maxWidth:58}}>{m.name.split(" ")[0]}</span></div>:<span style={{color:th.textFaint,fontSize:10}}>—</span>}</div>
              <div>
                <div style={{height:3,borderRadius:2,background:th.border,overflow:"hidden",width:60}}>
                  <div style={{width:`${t.progress}%`,height:"100%",background:meta.color,borderRadius:2}}/>
                </div>
                <span style={{color:th.textMuted,fontSize:9}}>{t.progress}%</span>
              </div>
              <button title={`Add child to ${t.name}`} onClick={()=>setModal({mode:"newChild",parentId:t.id,parentType:t.type})} className="btn-ghost"
                style={{background:"none",border:"none",color:th.textFaint,cursor:"pointer",fontSize:12,padding:"2px",borderRadius:3,lineHeight:1}}>+</button>
            </>
          )}
        </div>
        {isExp&&hasKids&&(
          <div className="slide-in">
            {renderRows(t.children||[],depth+1)}
            <div className="btn-ghost row-hover"
              style={{padding:`5px 14px 5px ${pl+18}px`,cursor:"pointer",display:"flex",alignItems:"center",gap:5,borderBottom:`1px solid ${th.border}18`}}
              onClick={()=>setModal({mode:"newChild",parentId:t.id,parentType:t.type})}>
              <span style={{color:th.textFaint,fontSize:10}}>+ Add child to <em style={{fontStyle:"normal",color:meta.color}}>{t.name}</em></span>
            </div>
          </div>
        )}
      </div>
    );
  });

  const {isMobile}=useBreakpoint();

  const filterDefs=[
    {label:"Type",    value:filterType,     set:setFilterType,     opts:taskTypes},
    {label:"Status",  value:filterS,         set:setFilterS,        opts:STATUSES},
    {label:"Priority",value:filterP,         set:setFilterP,        opts:PRIORITIES},
    {label:"Assignee",value:filterAssignee,  set:setFilterAssignee, opts:members.map(m=>({v:m.id,l:m.name}))},
  ];
  const anyFilter=filterType!=="All"||filterS!=="All"||filterP!=="All"||filterAssignee!=="All"||search;
  const clearFilters=()=>{setFilterType("All");setFilterS("All");setFilterP("All");setFilterAssignee("All");setSearch("");};

  return(
    <div style={{display:"flex",flexDirection:"column",height:"100%",overflow:"hidden"}}>

      {/* ── Search + Add row ── */}
      <div style={{height:44,padding:"0 12px",borderBottom:`1px solid ${th.barBorder}`,display:"flex",alignItems:"center",gap:6,flexShrink:0,background:th.barBg}}>
        <div style={{position:"relative",flex:1,maxWidth:isMobile?"none":200}}>
          <span style={{position:"absolute",left:8,top:"50%",transform:"translateY(-50%)",color:th.textFaint,fontSize:11,pointerEvents:"none"}}>🔍</span>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search tasks…"
            style={{...tIS,paddingLeft:26,height:30,fontSize:13,width:"100%"}}/>
        </div>
        {anyFilter&&(
          <button onClick={clearFilters} style={{height:30,padding:"0 10px",borderRadius:6,border:`1px solid ${th.accent}`,background:th.accent+"22",color:th.accentLight,cursor:"pointer",fontSize:10,fontWeight:600,flexShrink:0,whiteSpace:"nowrap"}}>✕ Clear</button>
        )}
        {!isMobile&&(
          <>
            <button onClick={()=>{const ids=collectAll(project.tasks).filter(t=>(t.children||[]).length>0).map(t=>t.id);setExpanded(Object.fromEntries(ids.map(id=>[id,true])));}} className="btn-ghost"
              style={{padding:"3px 9px",height:30,borderRadius:5,border:`1px solid ${th.border}`,background:"none",color:th.textMuted,cursor:"pointer",fontSize:10,fontWeight:500,whiteSpace:"nowrap"}}>↕ Expand</button>
            <button onClick={()=>setExpanded({})} className="btn-ghost"
              style={{padding:"3px 9px",height:30,borderRadius:5,border:`1px solid ${th.border}`,background:"none",color:th.textMuted,cursor:"pointer",fontSize:10,fontWeight:500,whiteSpace:"nowrap"}}>↕ Collapse</button>
          </>
        )}
        <button onClick={()=>setModal({mode:"new"})}
          style={{padding:"3px 14px",height:30,borderRadius:6,border:"none",background:th.accent,color:"#fff",cursor:"pointer",fontSize:11,fontWeight:600,whiteSpace:"nowrap",flexShrink:0}}>
          + Task
        </button>
      </div>

      {/* ── Filter chips — always visible, scrollable row on mobile ── */}
      <div style={{height:38,padding:"0 12px",borderBottom:`1px solid ${th.border}`,background:th.barBg,display:"flex",alignItems:"center",gap:5,flexShrink:0,overflowX:"auto",WebkitOverflowScrolling:"touch"}}>
        {filterDefs.map(({label,value,set,opts})=>{
          const active=value!=="All";
          return(
            <div key={label} style={{position:"relative",flexShrink:0}}>
              <select value={value} onChange={e=>set(e.target.value)}
                style={{appearance:"none",WebkitAppearance:"none",
                  height:26,padding:"0 20px 0 8px",
                  borderRadius:5,
                  border:`1px solid ${active?th.accent:th.border}`,
                  background:active?th.accent+"22":th.inputBg,
                  color:active?th.accentLight:th.textMuted,
                  fontSize:10,fontWeight:600,cursor:"pointer",outline:"none",
                  minWidth:75}}>
                <option value="All">{label}</option>
                {opts.map(o=>typeof o==="string"?<option key={o} value={o}>{o}</option>:<option key={o.v} value={o.v}>{o.l}</option>)}
              </select>
              <span style={{position:"absolute",right:5,top:"50%",transform:"translateY(-50%)",fontSize:7,color:active?th.accentLight:th.textFaint,pointerEvents:"none"}}>▼</span>
            </div>
          );
        })}
      </div>

      {/* ── Column headers ── */}
      <div style={{display:"grid",gridTemplateColumns:isMobile?"1fr 80px 28px":COL,padding:"0 14px",height:30,alignItems:"center",borderBottom:`1px solid ${th.border}`,background:th.panelBg,flexShrink:0,gap:7}}>
        {(isMobile?["Name","Status",""]:[" ","Name","Status","Priority","Assignee","Progress",""]).map((h,i)=>(
          <span key={i} style={{color:th.textFaint,fontSize:9,fontWeight:700,textTransform:"uppercase",letterSpacing:.8}}>{h}</span>
        ))}
      </div>

      <div style={{flex:1,overflowY:"auto",background:th.cardBg}}>
        {orderedGroups.map(grp=>{
          const tasks=grouped[grp]||[];
          return(
          <div key={grp}>
            <div style={{display:"flex",alignItems:"center",gap:7,padding:"6px 14px",background:th.groupBg,cursor:"pointer",borderBottom:`1px solid ${th.border}18`,userSelect:"none"}}
              onClick={()=>setCollapsed(c=>({...c,[grp]:!c[grp]}))}>
              <span style={{color:th.textFaint,fontSize:8,width:12}}>{collapsed[grp]?"▶":"▼"}</span>
              <span style={{fontWeight:700,fontSize:10,color:th.textSub,fontFamily:"'Plus Jakarta Sans',sans-serif",textTransform:"uppercase",letterSpacing:.9}}>{grp}</span>
              <span style={{color:th.textFaint,fontSize:9,marginLeft:2}}>({tasks.length})</span>
              <div style={{flex:1,height:1,background:th.border,marginLeft:5}}/>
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
          <div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:60,color:th.textFaint,gap:10}}>
            <div style={{fontSize:30}}>⚡</div>
            <div style={{fontSize:13,color:th.textMuted}}>No tasks yet</div>
            <button onClick={()=>setModal({mode:"new"})} style={{padding:"7px 16px",borderRadius:7,border:`1px solid ${th.accent}`,background:th.accent+"22",color:th.accentLight,cursor:"pointer",fontSize:12}}>+ Create first task</button>
          </div>
        )}
      </div>

      {modal&&(
        <TaskModal
          task={modal.mode==="edit"?modal.task:null}
          parentType={modal.parentType||null}
          members={members} groups={groups}
          taskTypes={taskTypes} typeMeta={typeMeta}
          onSave={(form)=>saveTask(form,modal.parentId)}
          onDelete={deleteTask}
          onClose={()=>setModal(null)}
          defaultGroup={modal.defaultGroup}
        />
      )}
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
  return(
    <div ref={ref} style={{position:"relative"}}>
      <button onClick={e=>{e.stopPropagation();setOpen(v=>!v);}} title="Filter by assignee"
        style={{padding:"4px 10px",borderRadius:6,border:`1px solid ${filterAssignee!=="All"?th.accent:"transparent"}`,background:filterAssignee!=="All"?th.accent+"22":"none",color:filterAssignee!=="All"?th.accentLight:th.textMuted,cursor:"pointer",fontSize:11,fontWeight:600,display:"flex",alignItems:"center",gap:4}}>
        👤 {filterAssignee!=="All"?"✓":""}
      </button>
      {open&&(
        <div style={{position:"absolute",top:"100%",left:0,marginTop:4,zIndex:50,minWidth:160,maxHeight:220,overflowY:"auto",background:th.modalBg,border:`1px solid ${th.borderSub}`,borderRadius:8,boxShadow:"0 8px 24px rgba(0,0,0,.3)",padding:4}}>
          <button onClick={()=>{setFilterAssignee("All");setOpen(false);}} style={{width:"100%",padding:"8px 10px",border:"none",background:filterAssignee==="All"?th.accent+"22":"none",color:filterAssignee==="All"?th.accentLight:th.textPrimary,cursor:"pointer",fontSize:11,textAlign:"left",borderRadius:4}}>All Assignees</button>
          {members.map(m=>(
            <button key={m.id} onClick={()=>{setFilterAssignee(m.id);setOpen(false);}} style={{width:"100%",padding:"8px 10px",border:"none",background:filterAssignee===m.id?th.accent+"22":"none",color:filterAssignee===m.id?th.accentLight:th.textPrimary,cursor:"pointer",fontSize:11,textAlign:"left",borderRadius:4,display:"flex",alignItems:"center",gap:6}}>
              <Avatar name={m.avatar} color={m.color} size={18}/>
              {m.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── GANTT PANEL ─────────────────────────────────────────────────────────────
// Left frozen label column + right scrollable timeline, fully synced.
// All depths visible by default; collapse/expand per row.
const LABEL_W = 220; // px — frozen left column width
const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const dateAt=(dayOffset)=>{const d=new Date(BASE_DATE);d.setDate(d.getDate()+dayOffset);return d;};
const firstDayOfMonth=(dayOffset)=>daysFromBase(new Date(dateAt(dayOffset).getFullYear(),dateAt(dayOffset).getMonth(),1));
const ZOOM_CONFIG = {
  Day:  {blockW:40, totalBlocks:92, unit:"day"},
  Week: {blockW:60, totalBlocks:12, unit:"week"},
  Month:{blockW:80, totalBlocks:12, unit:"month"},
};

function GanttPanel({project,members,onUpdateProject,compact=false,hideLabelColumn=false,collapsed:collapsedProp,setCollapsed:setCollapsedProp,grpCollapsed:grpCollapsedProp,setGrpCollapsed:setGrpCollapsedProp,taskPanelVisible,onToggleTaskPanel,modal:modalProp,setModal:setModalProp,draftTask,filterAssignee:filterAssigneeProp,setFilterAssignee:setFilterAssigneeProp,search="",taskPanelScrollRef,timelineScrollRef,scrollSyncingRef,onManageGroups,onManageTypes}){
  const th=useTheme();
  const [zoom,setZoom]=useState("Week");
  const [dragging,setDragging]=useState(null);
  const [tooltip,setTooltip]=useState(null);
  // collapsed = set of ids that ARE collapsed (children hidden). Default = all open.
  const [collapsedInternal,setCollapsedInternal]=useState(new Set());
  const [grpCollapsedInternal,setGrpCollapsedInternal]=useState({});
  const collapsed=collapsedProp!==undefined?collapsedProp:collapsedInternal;
  const setCollapsed=setCollapsedProp||setCollapsedInternal;
  const grpCollapsed=grpCollapsedProp!==undefined?grpCollapsedProp:grpCollapsedInternal;
  const setGrpCollapsed=setGrpCollapsedProp||setGrpCollapsedInternal;
  const [modalInternal,setModalInternal]=useState(null);
  const modal=modalProp!==undefined?modalProp:modalInternal;
  const setModal=setModalProp||setModalInternal;
  const [filterAssigneeInternal,setFilterAssigneeInternal]=useState("All");
  const filterAssignee=filterAssigneeProp!==undefined?filterAssigneeProp:filterAssigneeInternal;
  const setFilterAssignee=setFilterAssigneeProp||setFilterAssigneeInternal;
  const internalScrollRef=useRef(null);
  const scrollRef=timelineScrollRef||internalScrollRef;   // timeline scroll container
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

    const getClientX=(e)=>e.touches?e.touches[0].clientX:e.clientX;

    const onMove=(e)=>{
      if(e.cancelable)e.preventDefault(); // prevent page scroll while dragging
      const dd=Math.round((getClientX(e)-dragging.startX)*daysPerPx);
      const updated=updateById(project.tasks,dragging.id,t=>{
        if(dragging.dtype==="move"){
          const newStart=addCalendarDays(dragging.origStart,dd);
          const span=taskCalendarSpan({startDate:dragging.origStart,endDate:dragging.origEnd});
          const newEnd=addCalendarDays(newStart,span-1);
          return{...t,startDate:newStart,endDate:newEnd,duration:workingDaysBetween(newStart,newEnd)};
        }
        if(dragging.dtype==="resize-start"){
          const newStart=addCalendarDays(dragging.origStart,dd);
          if(newStart<=dragging.origEnd)
            return{...t,startDate:newStart,duration:workingDaysBetween(newStart,dragging.origEnd)};
          return t;
        }
        if(dragging.dtype==="resize-end"){
          const newEnd=addCalendarDays(dragging.origEnd,dd);
          if(newEnd>=dragging.origStart)
            return{...t,endDate:newEnd,duration:workingDaysBetween(dragging.origStart,newEnd)};
          return t;
        }
        return t;
      });
      onUpdateProject({...project,tasks:updated});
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

  const saveTask=(form,parentId)=>{
    let tasks;
    if(modal?.mode==="edit") tasks=updateById(project.tasks,form.id,()=>({...form}));
    else if(modal?.mode==="newChild"&&parentId) tasks=addChild(project.tasks,parentId,{...form,id:"t"+uid()});
    else tasks=[...project.tasks,{...form,id:"t"+uid()}];
    onUpdateProject({...project,tasks});
  };
  const deleteTask=(id)=>onUpdateProject({...project,tasks:deleteById(project.tasks,id)});
  const allGroups=project.groups?.length?project.groups:[...new Set(project.tasks.map(t=>t.group).filter(Boolean)),"General"].filter(Boolean);
  const taskTypes=project.taskTypes||TASK_TYPES;

  const today=getToday();
  const rowH=(row)=>row.type==="group"?32:row.depth>0?34:ROW_H;
  const totalH=flatRows.reduce((s,r)=>s+rowH(r),0);
  const zc=ZOOM_CONFIG[zoom]||ZOOM_CONFIG.Week;
  const {blockW:baseBlockW,totalBlocks,unit}=zc;
  const daysPerBlock=unit==="day"?1:unit==="week"?7:unit==="month"?365/12:30;
  const dayViewStartDay=useMemo(()=>{
    const all=collectAll(project.tasks);
    if(!all.length)return 0;
    const first=Math.min(...all.map(t=>taskStartDay(t)));
    return firstDayOfMonth(first);
  },[project.tasks]);
  const blockW=unit==="day"?baseBlockW:(timelineContainerW!=null?Math.max(baseBlockW,Math.floor(timelineContainerW/totalBlocks)):baseBlockW);
  const timelineW=totalBlocks*blockW;
  const barLeft=(t)=>{
    if(unit==="day"){const start=taskStartDay(t);return Math.max(0,(start-dayViewStartDay)*blockW);}
    if(unit==="week")return ((taskStartDay(t)-WEEK_START_OFFSET)/daysPerBlock)*blockW;
    return (taskStartDay(t)/daysPerBlock)*blockW;
  };
  const barWidth=(t)=>{
    if(unit==="day"){const start=taskStartDay(t),end=taskEndDay(t);const visStart=Math.max(start,dayViewStartDay),visEnd=Math.min(end,dayViewStartDay+totalBlocks-1);return Math.max(1,visEnd-visStart+1)*blockW;}
    if(unit==="month")return Math.max(monthViewBarWidth(taskStartDay(t),taskEndDay(t),blockW),4);
    return Math.max(Math.ceil((taskCalendarSpan(t)/daysPerBlock)*blockW),4);
  };
  const todayLineLeft=unit==="day"?(today>=dayViewStartDay&&today<dayViewStartDay+totalBlocks?(today-dayViewStartDay)*blockW:-999):unit==="week"?((today-WEEK_START_OFFSET)/daysPerBlock)*blockW:unit==="month"?(()=>{const d=dateAt(today);const mi=(d.getFullYear()-BASE_DATE.getFullYear())*12+(d.getMonth()-BASE_DATE.getMonth());if(mi<0||mi>=totalBlocks)return-999;const daysInMonth=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();return(mi+(d.getDate()-1)/daysInMonth)*blockW;})():(today/daysPerBlock)*blockW;

  const {isMobile,isTablet}=useBreakpoint();
  const isSmall=isMobile||isTablet;
  const [toolbarOpen,setToolbarOpen]=useState(false); // mobile overflow menu

  return(
    <div style={{display:"flex",flexDirection:"column",height:"100%",overflow:"hidden"}}>

      {/* ── Toolbar ── */}
      <div style={{minHeight:44,padding:"0 12px",borderBottom:`1px solid ${th.barBorder}`,display:"flex",alignItems:"center",gap:4,flexShrink:0,background:th.barBg,flexWrap:isSmall?"wrap":"nowrap"}}>

        {/* ── Group 1: Panel toggle + Assignee — hide on mobile (SplitView uses tabs instead) ── */}
        {onToggleTaskPanel&&!isMobile&&(<>
          <button onClick={onToggleTaskPanel} title={taskPanelVisible?"Hide task list":"Show task list"} className="btn-ghost"
            style={{padding:"4px 10px",borderRadius:6,border:`1px solid ${taskPanelVisible?th.accent:th.border}`,background:taskPanelVisible?th.accent+"22":"none",color:taskPanelVisible?th.accentLight:th.textMuted,cursor:"pointer",fontSize:11,fontWeight:600,display:"flex",alignItems:"center",gap:4,whiteSpace:"nowrap"}}>
            ☰ List{taskPanelVisible?" ✓":""}
          </button>
          <AssigneeFilterButton members={members} filterAssignee={filterAssignee} setFilterAssignee={setFilterAssignee} th={th}/>
          <div style={{width:1,height:20,background:th.border,margin:"0 4px",flexShrink:0}}/>
        </>)}

        {/* ── Group 2: Zoom ── */}
        {!compact&&(<>
          {!isMobile&&<span style={{color:th.textMuted,fontSize:10,fontWeight:600,flexShrink:0}}>Zoom</span>}
          <div style={{display:"flex",gap:2}}>
            {["Day","Week","Month"].map(z=>(
              <button key={z} onClick={()=>setZoom(z)} className="chip"
                style={{padding:"3px 9px",borderRadius:5,border:`1px solid ${zoom===z?th.accent:th.border}`,background:zoom===z?th.accent+"22":"none",color:zoom===z?th.accentLight:th.textMuted,cursor:"pointer",fontSize:10,fontWeight:600,whiteSpace:"nowrap"}}>{z}</button>
            ))}
          </div>
          {!isMobile&&<div style={{width:1,height:20,background:th.border,margin:"0 4px",flexShrink:0}}/>}
        </>)}

        {/* ── Group 3: Expand / Collapse — hide on mobile ── */}
        {!isMobile&&(
          <div style={{display:"flex",gap:2}}>
            <button onClick={()=>setCollapsed(new Set())} className="btn-ghost"
              style={{padding:"3px 9px",borderRadius:5,border:`1px solid ${th.border}`,background:"none",color:th.textMuted,cursor:"pointer",fontSize:10,fontWeight:500,whiteSpace:"nowrap"}}>
              ↕ Expand
            </button>
            <button onClick={()=>{const ids=new Set();collectAll(project.tasks).forEach(t=>{if((t.children||[]).length>0)ids.add(t.id);});setCollapsed(ids);}} className="btn-ghost"
              style={{padding:"3px 9px",borderRadius:5,border:`1px solid ${th.border}`,background:"none",color:th.textMuted,cursor:"pointer",fontSize:10,fontWeight:500,whiteSpace:"nowrap"}}>
              ↕ Collapse
            </button>
          </div>
        )}

        {/* ── Right: Add task + mobile overflow ── */}
        <div style={{marginLeft:"auto",display:"flex",gap:4,alignItems:"center",flexShrink:0}}>
          {isMobile&&(
            <div style={{position:"relative"}}>
              <button onClick={()=>setToolbarOpen(v=>!v)} className="btn-ghost"
                style={{width:32,height:32,borderRadius:6,border:`1px solid ${th.border}`,background:"none",color:th.textMuted,cursor:"pointer",fontSize:15,display:"flex",alignItems:"center",justifyContent:"center"}}>⋯</button>
              {toolbarOpen&&(
                <div style={{position:"absolute",right:0,top:"100%",marginTop:4,zIndex:50,background:th.modalBg,border:`1px solid ${th.borderSub}`,borderRadius:10,boxShadow:"0 8px 24px rgba(0,0,0,.3)",padding:6,minWidth:160}} onClick={()=>setToolbarOpen(false)}>
                  {onToggleTaskPanel&&<button onClick={onToggleTaskPanel} style={{width:"100%",padding:"8px 12px",border:"none",background:"none",color:th.textPrimary,cursor:"pointer",fontSize:12,textAlign:"left",borderRadius:6}}>☰ {taskPanelVisible?"Hide":"Show"} List</button>}
                  <button onClick={()=>setCollapsed(new Set())} style={{width:"100%",padding:"8px 12px",border:"none",background:"none",color:th.textPrimary,cursor:"pointer",fontSize:12,textAlign:"left",borderRadius:6}}>↕ Expand All</button>
                  <button onClick={()=>{const ids=new Set();collectAll(project.tasks).forEach(t=>{if((t.children||[]).length>0)ids.add(t.id);});setCollapsed(ids);}} style={{width:"100%",padding:"8px 12px",border:"none",background:"none",color:th.textPrimary,cursor:"pointer",fontSize:12,textAlign:"left",borderRadius:6}}>↕ Collapse All</button>
                  {onManageGroups&&<button onClick={onManageGroups} style={{width:"100%",padding:"8px 12px",border:"none",background:"none",color:th.textPrimary,cursor:"pointer",fontSize:12,textAlign:"left",borderRadius:6}}>📂 Groups</button>}
                  {onManageTypes&&<button onClick={onManageTypes} style={{width:"100%",padding:"8px 12px",border:"none",background:"none",color:th.textPrimary,cursor:"pointer",fontSize:12,textAlign:"left",borderRadius:6}}>🏷️ Types</button>}
                </div>
              )}
            </div>
          )}
          <button onClick={()=>setModal({mode:"new"})}
            style={{padding:"5px 14px",borderRadius:7,border:"none",background:th.accent,color:"#fff",cursor:"pointer",fontSize:11,fontWeight:600,whiteSpace:"nowrap"}}>
            + Task
          </button>
        </div>
      </div>

      {/* ── Main body: label col (optional) + timeline col ── */}
      <div style={{flex:1,display:"flex",overflow:"hidden"}}>

        {/* ── LEFT: frozen label column (hidden in split view) ── */}
        {!hideLabelColumn&&(
        <div style={{width:LABEL_W,flexShrink:0,display:"flex",flexDirection:"column",borderRight:`1px solid ${th.border}`,background:th.labelBg,borderRadius:"0 0 0 14px",overflow:"hidden"}}>
          <div style={{height:HEADER_H,flexShrink:0,borderBottom:`1px solid ${th.border}`,background:th.labelHeaderBg,display:"flex",alignItems:"center",padding:"0 10px"}}>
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
                        background:th.groupBg,borderBottom:`1px solid ${th.border}33`,cursor:"pointer",userSelect:"none"}}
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
          <div style={{height:HEADER_H,flexShrink:0,borderBottom:`1px solid ${th.border}`,background:th.labelHeaderBg,display:"flex",alignItems:"center",overflow:"hidden",position:"relative"}}>
            <div data-header-inner="1" ref={headerMirrorRef} style={{display:"flex",alignItems:"center",height:"100%",width:"100%",overflowX:"hidden",position:"relative"}}>
              <div style={{display:"flex",alignItems:"center",height:"100%",minWidth:timelineW,flexShrink:0}}>
                {unit==="day"&&Array.from({length:totalBlocks},(_,i)=>{
                  const d=dateAt(dayViewStartDay+i);
                  const isToday=(dayViewStartDay+i)===today;
                  return(
                    <div key={i} style={{width:blockW,flexShrink:0,borderRight:`1px solid ${th.border}`,display:"flex",alignItems:"center",justifyContent:"center",height:"100%"}}>
                      <span style={{color:isToday?th.accent:th.textMuted,fontSize:9,fontWeight:isToday?700:500}}>{MONTHS[d.getMonth()]} {d.getDate()}</span>
                    </div>
                  );
                })}
                {unit==="week"&&Array.from({length:totalBlocks},(_,i)=>{
                  const startDay=WEEK_START_OFFSET+i*7;
                  const d=dateAt(startDay);
                  const weekNum=i+1;
                  const isToday=today>=startDay&&today<startDay+7;
                  return(
                    <div key={i} style={{width:blockW,flexShrink:0,borderRight:`1px solid ${th.border}`,display:"flex",alignItems:"center",justifyContent:"center",height:"100%"}}>
                      <span style={{color:isToday?th.accent:th.textMuted,fontSize:9,fontWeight:isToday?700:500}}>W{weekNum}, {MONTHS[d.getMonth()]}</span>
                    </div>
                  );
                })}
                {unit==="month"&&Array.from({length:totalBlocks},(_,i)=>{
                  const d=new Date(BASE_DATE.getFullYear(),BASE_DATE.getMonth()+i,1);
                  const monthStartDay=daysFromBase(d);
                  const monthEndDay=daysFromBase(new Date(BASE_DATE.getFullYear(),BASE_DATE.getMonth()+i+1,0));
                  const isToday=today>=monthStartDay&&today<=monthEndDay;
                  return(
                    <div key={i} style={{width:blockW,flexShrink:0,borderRight:`1px solid ${th.border}`,display:"flex",alignItems:"center",justifyContent:"center",height:"100%"}}>
                      <span style={{color:isToday?th.accent:th.textMuted,fontSize:9,fontWeight:isToday?700:500}}>{MONTHS[d.getMonth()]}, {d.getFullYear()}</span>
                    </div>
                  );
                })}
                {todayLineLeft>=0&&<div style={{position:"absolute",left:todayLineLeft,top:0,width:2,height:"100%",background:th.accent+"66",zIndex:3,pointerEvents:"none"}}/>}
              </div>{/* end minWidth inner */}
            </div>{/* end scrollLeft mirror */}
          </div>{/* end frozen header */}

          {/* ── Scrollable body ── */}
          <div ref={scrollRef} style={{flex:1,overflow:"auto",minHeight:0}}
            onScroll={e=>{
              if(headerMirrorRef.current)headerMirrorRef.current.scrollLeft=e.currentTarget.scrollLeft;
              if(hideLabelColumn)syncScroll(scrollRef,taskPanelScrollRef)(e);
              else syncScroll(scrollRef,labelRef)(e);
            }}>
            <div style={{width:timelineW,minWidth:"100%",border:`1px solid ${th.border}`,borderRadius:"0 14px 14px 0",overflow:"hidden",background:th.labelHeaderBg}}>
              <div style={{width:timelineW,height:totalH,position:"relative",background:th.rowBg0,touchAction:dragging?"none":"auto"}}>
                {/* Vertical grid lines — rendered above row backgrounds (zIndex 4) */}
                {Array.from({length:totalBlocks+1},(_,i)=>(
                  <div key={"v"+i} style={{position:"absolute",left:i*blockW,top:0,width:1,height:"100%",
                    background:th.night
                      ?(i===totalBlocks?th.border:"rgba(255,255,255,0.07)")
                      :(i===totalBlocks?th.border:"rgba(0,0,0,0.08)"),
                    pointerEvents:"none",zIndex:4}}/>
                ))}
                {/* Horizontal grid lines at row boundaries — above row backgrounds */}
                {flatRows.reduce((acc,r,i)=>{const y=(i?acc[i-1]:0)+rowH(r);return[...acc,y];},[]).map((y,i)=>(
                  <div key={"h"+i} style={{position:"absolute",left:0,top:y,width:"100%",height:1,
                    background:th.night?"rgba(255,255,255,0.06)":"rgba(0,0,0,0.07)",
                    pointerEvents:"none",zIndex:4}}/>
                ))}
              {/* Today line — solid, above all rows and grid lines */}
              {todayLineLeft>=0&&<div style={{position:"absolute",left:todayLineLeft,top:0,width:2,height:"100%",background:th.accent,zIndex:6,pointerEvents:"none"}}>
                <div style={{position:"absolute",top:0,left:-12,background:th.accent,color:"#fff",fontSize:7,padding:"1px 4px",borderRadius:3,fontWeight:700,whiteSpace:"nowrap"}}>TODAY</div>
              </div>}

              {(()=>{
                let yOffset=0;
                return flatRows.map((row,ri)=>{
                  const rh=rowH(row);
                  const y=yOffset;
                  yOffset+=rh;

                  if(row.type==="group"){
                    return(
                      <div key={row.key} style={{position:"absolute",top:y,left:0,right:0,height:rh,
                        background:th.groupBg,borderBottom:`1px solid ${th.border}22`,zIndex:3}}>
                        <div style={{position:"absolute",top:rh/2-0.5,left:0,right:0,height:1,background:th.border}}/>
                      </div>
                    );
                  }

                  const t=row.task, depth=row.depth||0;
                  const tData=(draftTask&&draftTask.id===t.id)?draftTask:t;
                  const meta=(typeMeta||TYPE_META)[tData.type]||(typeMeta||TYPE_META).Task||TYPE_META.Task;
                  const isMilestone=tData.type==="Milestone"||tData.milestone;
                  const barL=barLeft(tData);
                  const barW=isMilestone?0:Math.max(barWidth(tData),4);
                  const barH=Math.max(24-depth*4,10);
                  const alpha=depth===0?1:depth===1?0.82:0.65;

                  return(
                    <div key={t.id+"_row"}
                      style={{position:"absolute",top:y,left:0,right:0,height:rh,zIndex:3,
                        background:depth===0?th.rowBg0:depth===1?th.rowBg1:th.rowBg2,
                        borderBottom:`1px solid ${th.border}11`}}>
                      {isMilestone?(
                        <div className="task-bar"
                          style={{position:"absolute",left:barL-7,top:(rh-14)/2,
                            width:Math.max(14,isMobile?24:14),height:Math.max(14,isMobile?24:14),
                            background:meta.color,transform:"rotate(45deg)",
                            cursor:dragging?.id===tData.id?"grabbing":"grab",
                            boxShadow:`0 0 8px ${meta.color}77`,zIndex:4,opacity:alpha,userSelect:"none",touchAction:"none"}}
                          onMouseDown={e=>{e.stopPropagation();e.preventDefault();setDragging({id:tData.id,dtype:"move",startX:e.clientX,origStart:tData.startDate,origEnd:tData.endDate});}}
                          onTouchStart={e=>{e.stopPropagation();setDragging({id:tData.id,dtype:"move",startX:e.touches[0].clientX,origStart:tData.startDate,origEnd:tData.endDate});}}
                          onMouseEnter={e=>setTooltip({x:e.clientX,y:e.clientY,task:tData})}
                          onMouseLeave={()=>setTooltip(null)}
                          onDoubleClick={()=>setModal({mode:"edit",task:tData})}/>
                      ):(
                        <div className="task-bar"
                          style={{
                            position:"absolute",left:barL,top:(rh-barH)/2,width:barW,height:barH,
                            borderRadius:depth===0?5:3,
                            cursor:dragging?.id===tData.id?"grabbing":"grab",
                            background:depth===0
                              ?meta.color
                              :`${meta.color}${depth===1?"99":"77"}`,
                            border:`1px solid ${meta.color}${depth===0?"cc":"99"}`,
                            boxShadow:depth===0?`0 2px 8px ${meta.color}44`:"none",
                            display:"flex",alignItems:"center",overflow:"hidden",
                            userSelect:"none",zIndex:4,opacity:alpha,touchAction:"none",
                          }}
                          onMouseDown={e=>{e.stopPropagation();e.preventDefault();setDragging({id:tData.id,dtype:"move",startX:e.clientX,origStart:tData.startDate,origEnd:tData.endDate});}}
                          onTouchStart={e=>{e.stopPropagation();setDragging({id:tData.id,dtype:"move",startX:e.touches[0].clientX,origStart:tData.startDate,origEnd:tData.endDate});}}
                          onMouseEnter={e=>setTooltip({x:e.clientX,y:e.clientY,task:tData})}
                          onMouseLeave={()=>setTooltip(null)}
                          onDoubleClick={()=>setModal({mode:"edit",task:tData})}>
                          {/* ── Left resize handle — wider on touch ── */}
                          <div style={{position:"absolute",left:0,top:0,width:isMobile?16:6,height:"100%",
                            cursor:"ew-resize",background:"transparent",borderRadius:`${depth===0?5:3}px 0 0 ${depth===0?5:3}px`,zIndex:5,flexShrink:0,touchAction:"none"}}
                            onMouseDown={e=>{e.stopPropagation();e.preventDefault();setDragging({id:tData.id,dtype:"resize-start",startX:e.clientX,origStart:tData.startDate,origEnd:tData.endDate});}}
                            onTouchStart={e=>{e.stopPropagation();setDragging({id:tData.id,dtype:"resize-start",startX:e.touches[0].clientX,origStart:tData.startDate,origEnd:tData.endDate});}}/>
                          {/* ── Progress fill ── */}
                          {(tData.progress||0)<100&&(
                            <div style={{position:"absolute",right:0,top:0,height:"100%",width:`${100-(tData.progress||0)}%`,
                              background:"rgba(255,255,255,0.45)",borderRadius:`0 ${depth===0?5:3}px ${depth===0?5:3}px 0`,pointerEvents:"none"}}/>
                          )}
                          {barW>36&&(
                            <span style={{position:"relative",paddingLeft:10,fontSize:10,fontWeight:500,
                              color:"#f8fafc",textShadow:"0 1px 2px rgba(0,0,0,.35)",letterSpacing:"0.02em",
                              overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",maxWidth:barW-20,pointerEvents:"none"}}>
                              {tData.name}
                            </span>
                          )}
                          {/* ── Right resize handle — wider on touch ── */}
                          <div style={{position:"absolute",right:0,top:0,width:isMobile?16:6,height:"100%",
                            cursor:"ew-resize",background:"transparent",borderRadius:`0 ${depth===0?5:3}px ${depth===0?5:3}px 0`,zIndex:5,touchAction:"none"}}
                            onMouseDown={e=>{e.stopPropagation();e.preventDefault();setDragging({id:tData.id,dtype:"resize-end",startX:e.clientX,origStart:tData.startDate,origEnd:tData.endDate});}}
                            onTouchStart={e=>{e.stopPropagation();setDragging({id:tData.id,dtype:"resize-end",startX:e.touches[0].clientX,origStart:tData.startDate,origEnd:tData.endDate});}}/>
                        </div>
                      )}
                    </div>
                  );
                });
              })()}
            </div>
          </div>
        </div>
      </div>
      </div>

      {tooltip&&(
        <div style={{position:"fixed",
          left:Math.min(tooltip.x+14, window.innerWidth-200),
          top:Math.max(8, Math.min(tooltip.y-10, window.innerHeight-140)),
          zIndex:999,
          background:th.modalBg,border:`1px solid ${th.borderSub}`,borderRadius:9,
          padding:"9px 13px",boxShadow:"0 8px 30px rgba(0,0,0,.4)",pointerEvents:"none",minWidth:180,maxWidth:240}}>
          <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:6}}>
            <TypePill type={tooltip.task.type||"Task"} typeMeta={typeMeta}/>
            <span style={{fontWeight:700,color:th.textPrimary,fontSize:12}}>{tooltip.task.name}</span>
          </div>
          <div style={{display:"flex",gap:4,flexWrap:"wrap",marginBottom:5}}>
            <Badge label={tooltip.task.priority} color={COLORS_P[tooltip.task.priority]}/>
            <Badge label={tooltip.task.status} color={COLORS_S[tooltip.task.status]} bg={!th.night?STATUS_BG[tooltip.task.status]:undefined}/>
          </div>
          <div style={{color:th.textMuted,fontSize:10}}>
            {tooltip.task.startDate} – {tooltip.task.endDate} · {tooltip.task.duration} working days · {tooltip.task.progress}%
          </div>
          {(tooltip.task.children||[]).length>0&&(
            <div style={{color:th.textMuted,fontSize:10,marginTop:3}}>
              {(tooltip.task.children||[]).length} child item{(tooltip.task.children||[]).length>1?"s":""}
            </div>
          )}
        </div>
      )}

      {!setModalProp&&modal&&(
        <TaskModal
          task={modal.mode==="edit"?modal.task:null}
          parentType={modal.parentType||null}
          members={members}
          groups={allGroups.length?allGroups:["General"]}
          taskTypes={taskTypes}
          typeMeta={typeMeta}
          onSave={(form)=>saveTask(form,modal.parentId)}
          onDelete={deleteTask}
          onClose={()=>setModal(null)}
          defaultGroup={(project.groups||["General"])[0]}
        />
      )}
    </div>
  );
}

// ─── GANTT VIEW — standalone Gantt chart (bars only, no task list panel) ──────
function GanttView({project,members,onUpdateProject}){
  const [collapsed,setCollapsed]=useState(new Set());
  const [grpCollapsed,setGrpCollapsed]=useState({});
  const scrollSyncingRef=useRef(false);
  return(
    <GanttPanel
      project={project} members={members} onUpdateProject={onUpdateProject}
      compact={false} hideLabelColumn={true}
      collapsed={collapsed} setCollapsed={setCollapsed}
      grpCollapsed={grpCollapsed} setGrpCollapsed={setGrpCollapsed}
      taskPanelVisible={false} onToggleTaskPanel={null}
      draftTask={null}
      filterAssignee="All" setFilterAssignee={()=>{}}
      search="" taskPanelScrollRef={null}
      timelineScrollRef={null} scrollSyncingRef={scrollSyncingRef}
    />
  );
}

// ─── SPLIT TASK PANEL — compact task list for split view ─────────────────────
// Uses same flat structure and row heights as GanttPanel for alignment.
function SplitTaskPanel({project,members,onUpdateProject,collapsed,setCollapsed,grpCollapsed,setGrpCollapsed,modal,setModal,filterAssignee="All",search="",onSearchChange,taskPanelScrollRef,onScrollSync}){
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
      <div style={{height:44,padding:"0 10px",borderBottom:`1px solid ${th.barBorder}`,display:"flex",alignItems:"center",flexShrink:0,background:th.barBg}}>
        <div style={{position:"relative",flex:1}}>
          <span style={{position:"absolute",left:7,top:"50%",transform:"translateY(-50%)",color:th.textFaint,fontSize:11,pointerEvents:"none"}}>🔍</span>
          <input value={search} onChange={e=>onSearchChange?.(e.target.value)} placeholder="Search tasks…"
            style={{...tIS,paddingLeft:24,height:28,fontSize:11,width:"100%"}}/>
        </div>
      </div>

      <div style={{display:"flex",alignItems:"center",padding:"0 10px",height:HEADER_H,borderBottom:`1px solid ${th.border}`,background:th.panelBg,flexShrink:0,gap:6}}>
        <span style={{flex:1,color:th.textMuted,fontSize:9,fontWeight:700,textTransform:"uppercase",letterSpacing:.8}}>Name</span>
        <span style={{width:7,color:th.textMuted,fontSize:9,fontWeight:700,textTransform:"uppercase",letterSpacing:.8}}>S</span>
        <span style={{width:22,color:th.textMuted,fontSize:9,fontWeight:700,textTransform:"uppercase",letterSpacing:.8}}>P</span>
        <span style={{width:18,color:th.textMuted,fontSize:9,fontWeight:700,textTransform:"uppercase",letterSpacing:.8}}>Who</span>
        <span style={{width:14}}/>
      </div>

      <div ref={taskPanelScrollRef} style={{flex:1,overflowY:"auto",background:th.cardBg,position:"relative"}}
        onScroll={e=>onScrollSync?.(e.currentTarget.scrollTop)}>
        {flatRows.length===0?(
          <div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:40,gap:8,minHeight:120}}>
            <div style={{fontSize:24}}>⚡</div>
            <div style={{fontSize:12,color:th.textMuted}}>No tasks yet</div>
            <button onClick={()=>setModal({mode:"new"})} style={{padding:"6px 14px",borderRadius:6,border:`1px solid ${th.accent}`,background:th.accent+"22",color:th.accentLight,cursor:"pointer",fontSize:11}}>+ Create first task</button>
          </div>
        ):(
        <div style={{height:totalH}}>
          {flatRows.map((row)=>{
            const rh=rowH(row);
            if(row.type==="group"){
              return(
                <div key={row.key}
                  style={{height:rh,display:"flex",alignItems:"center",padding:"0 10px",gap:6,
                    background:th.groupBg,borderBottom:`1px solid ${th.border}33`,cursor:"pointer",userSelect:"none"}}
                  onClick={()=>setGrpCollapsed(c=>({...c,[row.key]:!c[row.key]}))}>
                  <span style={{color:th.textFaint,fontSize:8}}>{grpCollapsed[row.key]?"▶":"▼"}</span>
                  <span style={{color:th.textSub,fontSize:10,fontWeight:700,textTransform:"uppercase",letterSpacing:.8,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{row.label}</span>
                </div>
              );
            }
            const t=row.task,depth=row.depth||0;
            const meta=(typeMeta||TYPE_META)[t.type]||(typeMeta||TYPE_META).Task||TYPE_META.Task;
            const hasKids=(t.children||[]).length>0;
            const isCollapsed=collapsed.has(t.id);
            const m=memberMap[t.assigneeId];
            return(
              <div key={t.id} className="row-hover"
                style={{height:rh,display:"flex",alignItems:"center",paddingLeft:10+depth*14,paddingRight:6,gap:5,
                  borderBottom:`1px solid ${th.border}18`,
                  background:depth===0?th.rowBg0:depth===1?th.rowBg1:th.rowBg2,cursor:"pointer"}}
                onClick={()=>setModal({mode:"edit",task:t})}>
                <span style={{width:12,flexShrink:0,cursor:hasKids?"pointer":"default",color:meta.color,fontSize:9,userSelect:"none"}}
                  onClick={e=>{e.stopPropagation();hasKids&&toggleCollapse(t.id);}}>
                  {hasKids?(isCollapsed?"▸":"▾"):""}
                </span>
                <span style={{fontSize:10,flexShrink:0}}>{meta.icon}</span>
                <span style={{flex:1,fontSize:11,color:depth===0?th.textPrimary:th.textSub,fontWeight:depth===0?600:400,
                  overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>
                  {t.name}
                </span>
                <span style={{width:7,height:7,borderRadius:"50%",background:COLORS_S[t.status],flexShrink:0}} title={t.status}/>
                <span style={{padding:"1px 5px",borderRadius:3,fontSize:9,fontWeight:700,
                  background:COLORS_P[t.priority]+"22",color:COLORS_P[t.priority],
                  border:`1px solid ${COLORS_P[t.priority]}33`,flexShrink:0,whiteSpace:"nowrap"}}>
                  {t.priority[0]}
                </span>
                {m?<Avatar name={m.avatar} color={m.color} size={16}/>:<span style={{width:16,height:16,borderRadius:"50%",border:`1px dashed ${th.textFaint}`,flexShrink:0}}/>}
                <button title="Add child" onClick={e=>{e.stopPropagation();setModal({mode:"newChild",parentId:t.id,parentType:t.type});}}
                  className="btn-ghost" style={{background:"none",border:"none",color:th.textFaint,cursor:"pointer",fontSize:11,padding:"1px 2px",borderRadius:3,lineHeight:1,flexShrink:0}}>+</button>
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
  const [collapsed,setCollapsed]=useState(new Set());
  const [grpCollapsed,setGrpCollapsed]=useState({});
  const [modal,setModal]=useState(null);
  const [draftTask,setDraftTask]=useState(null);

  const groups=project.groups||[...new Set(project.tasks.map(t=>t.group).filter(Boolean)),"General"];
  const taskTypes=project.taskTypes||TASK_TYPES;
  const typeMeta=project.typeMeta||TYPE_META;

  const saveTask=(form,parentId)=>{
    let tasks;
    if(modal?.mode==="edit") tasks=updateById(project.tasks,form.id,()=>({...form}));
    else if(modal?.mode==="newChild"&&parentId) tasks=addChild(project.tasks,parentId,{...form,id:"t"+uid()});
    else tasks=[...project.tasks,{...form,id:"t"+uid()}];
    const updGroups=form.group&&!groups.includes(form.group)?[...groups,form.group]:groups;
    onUpdateProject({...project,tasks,groups:updGroups});
  };
  const deleteTask=(id)=>onUpdateProject({...project,tasks:deleteById(project.tasks,id)});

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

  // ── Mobile/tablet layout: Gantt only (no internal tabs — navigation handles view switching) ──
  if(isSmall){
    return(
      <div style={{display:"flex",flexDirection:"column",height:"100%",overflow:"hidden"}}>
        <GanttPanel project={project} members={members} onUpdateProject={onUpdateProject} compact={false}
          hideLabelColumn={false} collapsed={collapsed} setCollapsed={setCollapsed}
          grpCollapsed={grpCollapsed} setGrpCollapsed={setGrpCollapsed}
          taskPanelVisible={false} onToggleTaskPanel={null}
          modal={modal} setModal={setModal} draftTask={draftTask}
          filterAssignee={filterAssignee} setFilterAssignee={setFilterAssignee}
          search={search} taskPanelScrollRef={null}
          timelineScrollRef={ganttScrollRef} scrollSyncingRef={scrollSyncingRef}/>
        {modal&&(
          <TaskModal task={modal.mode==="edit"?modal.task:null} parentType={modal.parentType||null}
            members={members} groups={groups.length?groups:["General"]}
            taskTypes={taskTypes} typeMeta={typeMeta}
            onSave={(form)=>saveTask(form,modal.parentId)} onDelete={deleteTask}
            onClose={()=>{setModal(null);setDraftTask(null);}} onFormChange={setDraftTask}
            defaultGroup={modal.defaultGroup}/>
        )}
      </div>
    );
  }

  return(
    <div ref={containerRef} style={{display:"flex",height:"100%",overflow:"hidden",userSelect:dragging?"none":"auto"}}>
      {/* ── Left: task panel ── */}
      {taskPanelVisible&&(
      <>
      <div style={{width:`${leftPct}%`,minWidth:0,display:"flex",flexDirection:"column",overflow:"hidden",flexShrink:0,borderRadius:"0 0 0 14px"}}>
        <SplitTaskPanel project={project} members={members} onUpdateProject={onUpdateProject}
          collapsed={collapsed} setCollapsed={setCollapsed} grpCollapsed={grpCollapsed} setGrpCollapsed={setGrpCollapsed}
          modal={modal} setModal={setModal} filterAssignee={filterAssignee}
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
          modal={modal} setModal={setModal} draftTask={draftTask}
          filterAssignee={filterAssignee} setFilterAssignee={setFilterAssignee}
          search={search} taskPanelScrollRef={taskPanelScrollRef} timelineScrollRef={ganttScrollRef} scrollSyncingRef={scrollSyncingRef}/>
      </div>
      {modal&&(
        <TaskModal
          task={modal.mode==="edit"?modal.task:null}
          parentType={modal.parentType||null}
          members={members} groups={groups.length?groups:["General"]}
          taskTypes={taskTypes} typeMeta={typeMeta}
          onSave={(form)=>saveTask(form,modal.parentId)}
          onDelete={deleteTask}
          onClose={()=>{setModal(null);setDraftTask(null);}}
          onFormChange={setDraftTask}
          defaultGroup={modal.defaultGroup}
        />
      )}
    </div>
  );
}

// ─── MEMBERS VIEW ─────────────────────────────────────────────────────────────
function MembersView({project,members,setMembers,onUpdateProject}){
  const [showModal,setShowModal]=useState(false);
  const [editMember,setEditMember]=useState(null);
  const th=useTheme();
  const {isMobile}=useBreakpoint();
  const [sel,setSel]=useState(null);
  const projectMembers=members.filter(m=>project.members.includes(m.id));
  const allItems=useMemo(()=>collectAll(project.tasks),[project.tasks]);
  const memberItems=sel?allItems.filter(x=>x.assigneeId===sel.id):[];
  const saveMember=(form)=>{
    const exists=members.find(m=>m.id===form.id);
    if(exists)setMembers(prev=>prev.map(m=>m.id===form.id?form:m));
    else{setMembers(prev=>[...prev,form]);onUpdateProject({...project,members:[...project.members,form.id]});}
    setShowModal(false);setEditMember(null);
  };
  const ROLE_C={Admin:th.accent,Member:"#3b82f6",Viewer:"#64748b"};
  const typeMeta=project.typeMeta||TYPE_META;

  // ── Member list panel ──
  const MemberList=(
    <div style={{display:"flex",flexDirection:"column",height:"100%",overflow:"hidden",borderRadius:isMobile?"0":"0 0 0 14px"}}>
      <div style={{padding:"10px 14px",borderBottom:`1px solid ${th.border}`,display:"flex",alignItems:"center",background:th.barBg,flexShrink:0}}>
        <span style={{color:th.textPrimary,fontSize:13,fontWeight:700,fontFamily:"'Plus Jakarta Sans',sans-serif",flex:1}}>Members ({projectMembers.length})</span>
        <button onClick={()=>{setEditMember(null);setShowModal(true);}} style={{padding:"5px 11px",borderRadius:7,border:"none",background:th.accent,color:"#fff",cursor:"pointer",fontSize:11,fontWeight:600}}>+ Add</button>
      </div>
      <div style={{flex:1,overflowY:"auto",padding:"7px",background:th.cardBg}}>
        {projectMembers.map(m=>{
          const cnt=allItems.filter(x=>x.assigneeId===m.id).length;
          const isSel=sel?.id===m.id;
          return(
            <div key={m.id} onClick={()=>setSel(isSel?null:m)}
              style={{display:"flex",alignItems:"center",gap:10,padding:"9px 10px",borderRadius:8,marginBottom:3,cursor:"pointer",background:isSel?(th.rowSelectedBg||th.accent+"22"):"transparent",border:`1px solid ${isSel?(th.rowSelectedBorder||th.accent+"33"):"transparent"}`}} className={isSel?"":"row-hover"}>
              <Avatar name={m.avatar} color={m.color} size={34}/>
              <div style={{flex:1,overflow:"hidden"}}>
                <div style={{color:th.textPrimary,fontSize:12,fontWeight:600,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{m.name}</div>
                <div style={{color:th.textMuted,fontSize:10,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{m.email}</div>
              </div>
              <div style={{display:"flex",flexDirection:"column",alignItems:"flex-end",gap:3}}>
                <Badge label={m.role} color={ROLE_C[m.role]}/>
                <span style={{color:th.textFaint,fontSize:9}}>{cnt} items</span>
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
          <div style={{padding:"12px 14px",borderBottom:`1px solid ${th.border}`,background:th.barBg,display:"flex",alignItems:"center",gap:10,flexShrink:0,flexWrap:"wrap"}}>
            {isMobile&&(
              <button onClick={()=>setSel(null)} className="btn-ghost"
                style={{background:"none",border:`1px solid ${th.border}`,borderRadius:6,color:th.textMuted,cursor:"pointer",fontSize:12,padding:"4px 8px",flexShrink:0}}>← Back</button>
            )}
            <Avatar name={sel.avatar} color={sel.color} size={isMobile?32:40}/>
            <div style={{flex:1,minWidth:0}}>
              <div style={{color:th.textPrimary,fontSize:isMobile?13:15,fontWeight:700,fontFamily:"'Plus Jakarta Sans',sans-serif",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{sel.name}</div>
              <div style={{color:th.textMuted,fontSize:10,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{sel.email}</div>
            </div>
            <button onClick={()=>{setEditMember(sel);setShowModal(true);}} style={{padding:"5px 10px",borderRadius:7,border:`1px solid ${th.borderSub}`,background:"none",color:th.textSub,cursor:"pointer",fontSize:11,flexShrink:0}} className="btn-ghost">✎ Edit</button>
            <button onClick={()=>{onUpdateProject({...project,members:project.members.filter(x=>x!==sel.id)});setSel(null);}} style={{padding:"5px 10px",borderRadius:7,border:"1px solid #ef444444",background:"#ef444411",color:"#ef4444",cursor:"pointer",fontSize:11,flexShrink:0}}>Remove</button>
          </div>
          <div style={{display:"flex",borderBottom:`1px solid ${th.border}`,flexShrink:0}}>
            {[["Total",memberItems.length,th.accent],["Done",memberItems.filter(t=>t.status==="Done").length,"#22c55e"],["Active",memberItems.filter(t=>t.status==="In Progress").length,"#3b82f6"],["Blocked",memberItems.filter(t=>t.status==="Blocked").length,"#ef4444"]].map(([l,v,c])=>(
              <div key={l} style={{flex:1,padding:isMobile?"8px 6px":"12px 16px",borderRight:`1px solid ${th.border}`,background:th.memberStatBg,textAlign:isMobile?"center":"left"}}>
                <div style={{color:c,fontSize:isMobile?16:20,fontWeight:800,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>{v}</div>
                <div style={{color:th.textMuted,fontSize:9,marginTop:1}}>{l}</div>
              </div>
            ))}
          </div>
          <div style={{flex:1,overflowY:"auto"}}>
            <div style={{padding:"8px 14px",color:th.textMuted,fontSize:10,fontWeight:700,textTransform:"uppercase",letterSpacing:.8,borderBottom:`1px solid ${th.border}`,background:th.memberStatBg}}>Assigned Work Items</div>
            {memberItems.length===0
              ?<div style={{padding:36,textAlign:"center",color:th.textFaint,fontSize:12}}>No items assigned</div>
              :memberItems.map((t,i)=>{
                const meta=(typeMeta||TYPE_META)[t.type]||(typeMeta||TYPE_META).Task||TYPE_META.Task;
                return(
                  <div key={t.id+i} className="row-hover" style={{display:"flex",alignItems:"center",gap:9,padding:"8px 14px",borderBottom:`1px solid ${th.border}18`,flexWrap:isMobile?"wrap":"nowrap"}}>
                    <Dot color={COLORS_S[t.status]} size={6}/>
                    <div style={{flex:1,overflow:"hidden",minWidth:0}}>
                      <div style={{display:"flex",alignItems:"center",gap:5,marginBottom:1,flexWrap:"wrap"}}>
                        <TypePill type={t.type} typeMeta={typeMeta}/>
                        <span style={{fontSize:12,color:th.textPrimary,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{t.name}</span>
                      </div>
                    </div>
                    <div style={{display:"flex",gap:4,alignItems:"center",flexShrink:0}}>
                      <Badge label={t.status} color={COLORS_S[t.status]} bg={!th.night?STATUS_BG[t.status]:undefined}/>
                      {!isMobile&&<Badge label={t.priority} color={COLORS_P[t.priority]}/>}
                      <div style={{width:40,flexShrink:0}}>
                        <div style={{height:3,borderRadius:2,background:th.border,overflow:"hidden"}}>
                          <div style={{width:`${t.progress}%`,height:"100%",background:meta.color,borderRadius:2}}/>
                        </div>
                        <span style={{color:th.textMuted,fontSize:9}}>{t.progress}%</span>
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        </>
      ):(
        <div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",flex:1,color:th.textFaint,gap:10}}>
          <div style={{fontSize:36}}>👥</div>
          <div style={{fontSize:13,color:th.textMuted}}>Select a member to view their work items</div>
        </div>
      )}
    </div>
  );

  return(
    <div style={{display:"flex",height:"100%",overflow:"hidden"}}>
      {isMobile?(
        // Mobile: show list or detail, not both
        sel ? MemberDetail : MemberList
      ):(
        // Tablet/Desktop: side by side
        <>
          <div style={{width:300,borderRight:`1px solid ${th.border}`,flexShrink:0,display:"flex",flexDirection:"column",overflow:"hidden",borderRadius:"0 0 0 14px"}}>
            {MemberList}
          </div>
          {MemberDetail}
        </>
      )}
      {showModal&&<MemberModal member={editMember} onSave={saveMember} onClose={()=>setShowModal(false)}/>}
    </div>
  );
}

// ─── EMPTY STATE ──────────────────────────────────────────────────────────────
function EmptyState({onAddProject}){
  const th=useTheme();
  return(
    <div className="fade-in" style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",flex:1,gap:18,padding:40,background:th.cardBg}}>
      <div style={{width:68,height:68,borderRadius:16,background:`linear-gradient(135deg,${th.accent}22,#3b82f622)`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:30,border:`1px solid ${th.accent}33`}}>⚡</div>
      <div style={{textAlign:"center"}}>
        <div style={{color:th.textPrimary,fontSize:20,fontWeight:800,fontFamily:"'Plus Jakarta Sans',sans-serif",marginBottom:7}}>Welcome to FlowGantt</div>
        <div style={{color:th.textMuted,fontSize:13,maxWidth:320,lineHeight:1.65}}>Create your first project to start managing tasks with unlimited nesting — any type, any depth.</div>
      </div>
      <button onClick={onAddProject} style={{padding:"11px 26px",borderRadius:9,border:"none",background:`linear-gradient(135deg,${th.accent},#6366f1)`,color:"#fff",cursor:"pointer",fontSize:14,fontWeight:700,boxShadow:`0 4px 18px ${th.accent}44`}}>
        + Create First Project
      </button>
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10,marginTop:4,maxWidth:440}}>
        {[["☰","List View","Infinitely nested tasks — any type"],["⧉","Split View","List + Gantt timeline side by side"],["👥","Members","Assign & track work across all levels"]].map(([ic,t,d])=>(
          <div key={t} style={{padding:"12px 14px",borderRadius:9,border:`1px solid ${th.border}`,background:th.barBg,textAlign:"center"}}>
            <div style={{fontSize:18,marginBottom:4}}>{ic}</div>
            <div style={{color:th.textSub,fontSize:11,fontWeight:600,marginBottom:3}}>{t}</div>
            <div style={{color:th.textFaint,fontSize:10,lineHeight:1.5}}>{d}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── TOP BAR ─────────────────────────────────────────────────────────────────
function TopBar({night,setNight,zoom,setZoom,onMenuOpen}){
  const th=useTheme();
  const {isMobile,isTablet}=useBreakpoint();
  const isSmall=isMobile||isTablet;
  const zoomIn =()=>setZoom(z=>Math.min(150,z+10));
  const zoomOut=()=>setZoom(z=>Math.max(75, z-10));
  return(
    <div style={{height:44,background:th.barBg,borderBottom:`1px solid ${th.barBorder}`,display:"flex",alignItems:"center",padding:"0 12px",gap:8,flexShrink:0,borderRadius:isSmall?"0":"14px 14px 0 0"}}>
      {isSmall&&(
        <button onClick={onMenuOpen} className="btn-ghost"
          style={{width:36,height:36,borderRadius:8,border:`1px solid ${th.border}`,background:"none",color:th.textMuted,cursor:"pointer",fontSize:18,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
          ☰
        </button>
      )}
      {isSmall&&<span style={{fontFamily:"'Plus Jakarta Sans',sans-serif",fontWeight:800,fontSize:13,color:th.textPrimary,flex:1}}>FlowGantt</span>}
      {!isSmall&&<div style={{flex:1}}/>}
      <div style={{display:"flex",gap:3,alignItems:"center"}}>
        <div style={{display:"flex",alignItems:"center",gap:2,borderRight:`1px solid ${th.border}`,paddingRight:8}}>
          <button onClick={zoomOut} className="btn-ghost" style={{width:28,height:28,borderRadius:5,border:`1px solid ${th.border}`,background:"none",color:th.textMuted,cursor:"pointer",fontSize:15,fontWeight:600,display:"flex",alignItems:"center",justifyContent:"center"}}>−</button>
          {!isMobile&&<span style={{minWidth:36,textAlign:"center",color:th.textMuted,fontSize:11,fontWeight:600}}>{zoom}%</span>}
          <button onClick={zoomIn}  className="btn-ghost" style={{width:28,height:28,borderRadius:5,border:`1px solid ${th.border}`,background:"none",color:th.textMuted,cursor:"pointer",fontSize:15,fontWeight:600,display:"flex",alignItems:"center",justifyContent:"center"}}>+</button>
        </div>
        <button onClick={()=>setNight(n=>!n)}
          style={{marginLeft:4,width:34,height:20,borderRadius:10,border:`1px solid ${th.border}`,background:night?th.accent+"33":th.inputBg,cursor:"pointer",padding:0,position:"relative",flexShrink:0,transition:"background .2s"}}>
          <div style={{position:"absolute",top:2,left:night?16:2,width:14,height:14,borderRadius:"50%",background:night?th.accentLight:th.textMuted,transition:"left .2s,background .2s",display:"flex",alignItems:"center",justifyContent:"center",fontSize:8}}>
            {night?"🌙":"☀️"}
          </div>
        </button>
      </div>
    </div>
  );
}

// ─── ROOT APP ─────────────────────────────────────────────────────────────────
export default function App(){
  const [projects,setProjects]=useState([SEED_PROJECT]);
  const [members,setMembers]=useState(SEED_MEMBERS);
  const [activeProject,setActiveProject]=useState(SEED_PROJECT);
  const [activePage,setActivePage]=useState("split");
  const [showAddProject,setShowAddProject]=useState(false);
  const [showManageGroups,setShowManageGroups]=useState(false);
  const [showManageTypes,setShowManageTypes]=useState(false);
  const [navCollapsed,setNavCollapsed]=useState(false);
  const [night,setNight]=useState(false);
  const [zoom,setZoom]=useState(100);
  const th=night?DARK:LIGHT;
  const {isMobile,isTablet}=useBreakpoint();
  const isSmall=isMobile||isTablet;

  // On mobile/tablet start with drawer closed
  useEffect(()=>{if(isSmall)setNavCollapsed(true);},[isSmall]);

  const updateProject=useCallback((updated)=>{
    setProjects(p=>p.map(x=>x.id===updated.id?updated:x));
    if(activeProject?.id===updated.id)setActiveProject(updated);
  },[activeProject]);

  const addProject=(p)=>{setProjects(prev=>[...prev,p]);setActiveProject(p);setActivePage("tasks");};

  useEffect(()=>{
    if(activeProject){const fresh=projects.find(p=>p.id===activeProject.id);if(fresh&&fresh!==activeProject)setActiveProject(fresh);}
  },[projects]);

  useEffect(()=>{
    const onKey=(e)=>{
      if((e.ctrlKey||e.metaKey)&&(e.key==="="||e.key==="+")){e.preventDefault();setZoom(z=>Math.min(150,z+10));}
      if((e.ctrlKey||e.metaKey)&&e.key==="-"){e.preventDefault();setZoom(z=>Math.max(75,z-10));}
    };
    window.addEventListener("keydown",onKey);
    return()=>window.removeEventListener("keydown",onKey);
  },[]);

  // 4 primary views — same on both bottom tabs and sidebar
  const VIEWS=[
    {id:"tasks",  icon:"☰",  label:"List"},
    {id:"split",  icon:"⧉",  label:"Split"},
    {id:"gantt",  icon:"📊", label:"Gantt"},
    {id:"members",icon:"👥", label:"Members"},
  ];

  // bottom nav shown on mobile AND tablet
  const showBottomNav=isSmall&&!!activeProject;
  const bottomNavH=56;

  return(
    <ThemeCtx.Provider value={th}>
    <div style={{fontFamily:"'Inter','Plus Jakarta Sans',sans-serif",background:th.rootBg,width:"100%",height:"100%",minHeight:"100vh",display:"flex",flexDirection:"column",overflow:"hidden",padding:isSmall?0:"8px",transition:"background .25s"}}>
      <G th={th}/>

      <div style={{display:"flex",flex:1,overflow:"hidden",gap:isSmall?0:8,minHeight:0,height:"100%",zoom:isSmall?1:(zoom/100)*1.2}}>

        {/* Sidebar — drawer on mobile/tablet, inline on desktop */}
        <Sidebar
          projects={projects} activeProject={activeProject}
          setActiveProject={p=>{setActiveProject(p);}}
          activePage={activePage} setActivePage={setActivePage}
          onAddProject={()=>setShowAddProject(true)}
          navCollapsed={navCollapsed} setNavCollapsed={setNavCollapsed}
          onManageGroups={()=>activeProject&&setShowManageGroups(true)}
          onManageTypes={()=>activeProject&&setShowManageTypes(true)}/>

        {/* Main content */}
        <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden",
          borderRadius:isSmall?0:14,
          border:isSmall?"none":`1px solid ${th.cardBorder}`,
          background:th.cardBg,
          boxShadow:night?"0 4px 32px rgba(0,0,0,.4)":"0 4px 32px rgba(100,100,150,.1)",
          minHeight:0,
          paddingBottom:showBottomNav?bottomNavH:0}}>

          <TopBar night={night} setNight={setNight} zoom={zoom} setZoom={setZoom} onMenuOpen={()=>setNavCollapsed(false)}/>

          <div style={{flex:1,overflow:"hidden"}} className="fade-in">
            {!activeProject
              ?<EmptyState onAddProject={()=>setShowAddProject(true)}/>
              :activePage==="tasks"
                ?<TaskListView project={activeProject} members={members} onUpdateProject={updateProject}/>
                :activePage==="split"
                  ?<SplitView project={activeProject} members={members} onUpdateProject={updateProject}/>
                  :activePage==="gantt"
                    ?<GanttView project={activeProject} members={members} onUpdateProject={updateProject}/>
                    :activePage==="members"
                      ?<MembersView project={activeProject} members={members} setMembers={setMembers} onUpdateProject={updateProject}/>
                      :null}
          </div>
        </div>
      </div>

      {/* ── Bottom nav — mobile AND tablet ── */}
      {showBottomNav&&(
        <div style={{position:"fixed",bottom:0,left:0,right:0,height:bottomNavH,
          background:th.barBg,borderTop:`1px solid ${th.border}`,
          display:"flex",alignItems:"stretch",justifyContent:"space-around",
          zIndex:100,paddingBottom:"env(safe-area-inset-bottom)"}}>
          {VIEWS.map(v=>{
            const act=activePage===v.id;
            return(
              <button key={v.id} onClick={()=>setActivePage(v.id)}
                style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",
                  gap:3,background:"none",border:"none",cursor:"pointer",
                  color:act?th.accent:th.textMuted,
                  borderTop:act?`2px solid ${th.accent}`:"2px solid transparent",
                  transition:"color .15s,border-color .15s"}}>
                <span style={{fontSize:20,lineHeight:1}}>{v.icon}</span>
                <span style={{fontSize:10,fontWeight:act?700:500,letterSpacing:.2}}>{v.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {showAddProject&&<AddProjectModal onSave={addProject} onClose={()=>setShowAddProject(false)}/>}
      {activeProject&&showManageGroups&&<ManageGroupsModal project={activeProject} onUpdateProject={updateProject} onClose={()=>setShowManageGroups(false)}/>}
      {activeProject&&showManageTypes&&<ManageTypesModal project={activeProject} onUpdateProject={updateProject} onClose={()=>setShowManageTypes(false)}/>}
    </div>
    </ThemeCtx.Provider>
  );
}