import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import React from "react";
import { DARK, LIGHT } from "./src/app/theme/theme.js";
import useBreakpoint from "./src/hooks/useBreakpoint.js";
import {
  ThemeCtx,
  ProjectModalCtx,
  TaskFilterCtx,
  ToastCtx,
  useTheme,
  useProjectModal,
  useTaskFilter,
  useToast,
} from "./src/hooks/contexts.js";
import Avatar from "./src/components/primitives/Avatar.jsx";
import Badge from "./src/components/primitives/Badge.jsx";
import Dot from "./src/components/primitives/Dot.jsx";
import TypePill from "./src/components/primitives/TypePill.jsx";
import EmptyState from "./src/components/feedback/EmptyState.jsx";
import Modal from "./src/components/overlay/Modal.jsx";
import TaskPanel from "./src/components/overlay/TaskPanel.jsx";
import ModalHeader from "./src/components/overlay/ModalHeader.jsx";
import Field from "./src/components/form/Field.jsx";
import {
  TASK_TYPES,
  PRIORITIES,
  STATUSES,
  COLORS_P,
  COLORS_S,
  STATUS_BG,
  TYPE_META,
  PROJECT_COLORS,
  PROJECT_ICONS,
  DAY_W,
  ROW_H,
  SIDEBAR_W,
  HEADER_H,
  TOTAL_DAYS,
} from "./src/domain/constants/taskConstants.js";
import {
  REGIONS,
  LEAVE_TYPES,
  LEAVE_COLORS,
  REGION_COLORS,
  REGION_HOLIDAYS,
} from "./src/domain/constants/holidayConstants.js";
import {
  CSV_TEMPLATE_TASKS,
  CSV_TEMPLATE_MEMBERS,
  CSV_TEMPLATE_HOLIDAYS,
} from "./src/domain/constants/csvTemplates.js";
import {
  BASE_DATE,
  WEEK_START_OFFSET,
  toISO,
  toDisplay,
  fromDisplay,
  parseDate,
  isWeekend,
  daysFromBase,
  getToday,
  workingDaysBetween,
  addWorkingDays,
  addCalendarDays,
  taskStartDay,
  taskEndDay,
  taskCalendarSpan,
  monthViewBarWidth,
  buildHolidaySet,
  countNonWorkingDays,
  addWorkingDaysWithHolidays,
  getProjectHolidayDates,
} from "./src/domain/utils/dateUtils.js";
import { mkItem, mkItemFromLegacy } from "./src/domain/utils/seedFactories.js";
import {
  uid,
  updateById,
  deleteById,
  addChild,
  collectAll,
  sortByDate,
  normalizeTaskTree,
} from "./src/domain/utils/taskTree.js";
import { mkIS, mkSS } from "./src/features/views/viewStyles.js";
import TaskListView from "./src/features/views/task-list/TaskListView.jsx";
import GanttView from "./src/features/views/gantt/GanttView.jsx";
import SplitView from "./src/features/views/gantt/SplitView.jsx";
import MembersView from "./src/features/views/members/MembersView.jsx";
import DashboardView from "./src/features/views/projects/DashboardView.jsx";
import ProjectsListView from "./src/features/views/projects/ProjectsListView.jsx";
import ProjectDashboardView from "./src/features/views/projects/ProjectDashboardView.jsx";
import {
  TaskModal,
  AddProjectModal,
  ManageGroupsModal,
  ManageTypesModal,
} from "./src/features/modals/ProjectTaskModals.jsx";
import {
  ManageHolidaysInline,
  ManageGroupsInline,
  ManageTypesInline,
} from "./src/features/views/settings/ManageInlineViews.jsx";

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
      <Field th={th} label="Name">
        <input style={tIS} value={form.name} onChange={e=>s("name",e.target.value)} placeholder={`${form.type} name…`} autoFocus/>
      </Field>
      <Field th={th} label="Description">
        <textarea style={{...tIS,height:52,resize:"none"}} value={form.description||""} onChange={e=>s("description",e.target.value)} placeholder="Add details…"/>
      </Field>
      <div style={{display:"grid",gridTemplateColumns:isMobile?"1fr":"1fr 1fr",gap:10}}>
        <Field th={th} label="Status">
          <select style={tSS} value={form.status} onChange={e=>{const st=e.target.value;s("status",st);if(st==="Done")s("progress",100);else if(st==="To Do")s("progress",0);}}>{STATUSES.map(x=><option key={x}>{x}</option>)}</select>
        </Field>
        <Field th={th} label="Priority">
          <select style={tSS} value={form.priority} onChange={e=>s("priority",e.target.value)}>{PRIORITIES.map(x=><option key={x}>{x}</option>)}</select>
        </Field>
        <Field th={th} label="Assignee">
          <select style={tSS} value={form.assigneeId||""} onChange={e=>s("assigneeId",e.target.value)}>
            <option value="">Unassigned</option>
            {members.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
        </Field>
        {showGroup&&(
          <Field th={th} label="Group / Section">
            <select style={tSS} value={form.group||""} onChange={e=>s("group",e.target.value)}>
              {groups.map(g=><option key={g}>{g}</option>)}
            </select>
          </Field>
        )}
        <Field th={th} label="Start Date">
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
        <Field th={th} label="Duration (days)">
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
        <Field th={th} label="End Date">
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
      <Field th={th} label={`Progress — ${form.progress||0}%`}>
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
function LegacyChildRow({child,members,onSave,onDelete,typeMeta}){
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
function LegacyInlineAddForm({form,setForm,members,onSave,onCancel,accentColor}){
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
function LegacyTaskModal({task,parentType,members,groups,taskTypes,typeMeta,onSave,onDelete,onClose,onFormChange,defaultGroup,allTasks=[],project}){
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
    <TaskPanel th={th} isMobile={isMobile} isTablet={false} onClose={handleClose} footer={Footer}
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
        <Field th={th} label="Title" required>
          <input style={{...inputStyle,fontSize:14,fontWeight:500}} value={form.name} onChange={e=>s("name",e.target.value)} placeholder="Task title" autoFocus/>
        </Field>

        <SectionDivider label="Details"/>

        {/* Status + Priority with color indicators */}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
          <Field th={th} label="Status">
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
          <Field th={th} label="Priority">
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
          <Field th={th} label="Assignee">
            <div style={{position:"relative"}}>
              <select style={selectStyle} value={form.assigneeId||""} onChange={e=>s("assigneeId",e.target.value)}>
                <option value="">Unassigned</option>
                {members.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
              <span style={{position:"absolute",right:10,top:"50%",transform:"translateY(-50%)",pointerEvents:"none",color:th.textMuted,fontSize:11}}>▾</span>
            </div>
          </Field>
          {!parentType&&(
            <Field th={th} label="Group">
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
                <Field th={th} label="Start Date">
                  <input style={inputStyle} type="date" value={form.startDate||today} onChange={e=>{
                    const sd=e.target.value;
                    s("startDate",sd);
                    const dur=form.duration||curDuration;
                    s("endDate",addWorkingDaysWithHolidays(sd,dur-1,hols));
                  }}/>
                </Field>
                <Field th={th} label={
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
              <Field th={th} label="Duration (working days)">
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
        <Field th={th} label={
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
        <Field th={th} label="">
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
              <LegacyChildRow key={child.id||ci} child={child} members={members}
                onSave={upd=>updateChild(ci,upd)} onDelete={()=>deleteChild(ci)} typeMeta={tMeta}/>
            ))}
            {addCF&&(
              <LegacyInlineAddForm form={addCF} setForm={setAddCF} members={members} groups={groups}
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

function LegacyAddProjectModal({onSave,onClose,existing}){
  const th=useTheme();
  const {isMobile}=useBreakpoint();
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
    <Modal th={th} isMobile={isMobile} onClose={onClose} width={520} footer={footer}>
      <ModalHeader th={th} title={isEdit?"Edit Project":"New Project"} onClose={onClose}/>
      <div style={{display:"flex",flexDirection:"column",gap:16,paddingBottom:8}}>
        <Field th={th} label="Project Name" required>
          <input style={tIS} value={form.name} onChange={e=>s("name",e.target.value)} placeholder="e.g. Website Redesign" autoFocus/>
        </Field>
        <Field th={th} label="Description">
          <textarea style={{...tIS,height:64,resize:"none"}} value={form.description} onChange={e=>s("description",e.target.value)} placeholder="What is this project about?"/>
        </Field>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
          <Field th={th} label="Icon">
            <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>
              {PROJECT_ICONS.map(ic=><button key={ic} onClick={()=>s("icon",ic)} style={{width:36,height:36,borderRadius:7,border:`2px solid ${form.icon===ic?th.accent:th.border}`,background:form.icon===ic?th.accentSoftBg:th.inputBg,fontSize:16,cursor:"pointer"}}>{ic}</button>)}
            </div>
          </Field>
          <Field th={th} label="Color">
            <div style={{display:"flex",gap:6,flexWrap:"wrap",paddingTop:4}}>
              {PROJECT_COLORS.map(c=><button key={c} onClick={()=>s("color",c)} style={{width:26,height:26,borderRadius:"50%",background:c,border:`3px solid ${form.color===c?"#fff":"transparent"}`,outline:form.color===c?`2px solid ${c}`:"none",cursor:"pointer"}}/>)}
            </div>
          </Field>
        </div>

        {/* Groups */}
        <Field th={th} label="Groups">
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
        <Field th={th} label="Task Types">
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
function LegacyManageGroupsModal({project,onUpdateProject,onClose}){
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
    <Modal th={th} isMobile={false} onClose={onClose} width={440} footer={
      <div style={{display:"flex",gap:9,justifyContent:"flex-end",padding:"12px 16px 20px",borderTop:`1px solid ${th.border}`,flexShrink:0,background:th.modalBg}}>
        <button onClick={onClose} style={{padding:"10px 14px",borderRadius:9,border:`1px solid ${th.borderSub}`,background:"none",color:th.textSub,cursor:"pointer",fontSize:12,minHeight:44}}>Cancel</button>
        <button onClick={save} style={{padding:"10px 18px",borderRadius:9,border:"none",background:th.accent,color:"#fff",cursor:"pointer",fontSize:12,fontWeight:700,minHeight:44}}>Save</button>
      </div>
    }>
      <ModalHeader th={th} title="Manage Groups / Sections" icon="📂" onClose={onClose}/>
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

function LegacyManageTypesModal({project,onUpdateProject,onClose}){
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
    <Modal th={th} isMobile={false} onClose={onClose} width={500} footer={
      <div style={{display:"flex",gap:9,justifyContent:"flex-end",padding:"12px 16px 20px",borderTop:`1px solid ${th.border}`,flexShrink:0,background:th.modalBg}}>
        <button onClick={onClose} style={{padding:"10px 14px",borderRadius:9,border:`1px solid ${th.borderSub}`,background:"none",color:th.textSub,cursor:"pointer",fontSize:12,minHeight:44}}>Cancel</button>
        <button onClick={save} style={{padding:"10px 18px",borderRadius:9,border:"none",background:th.accent,color:"#fff",cursor:"pointer",fontSize:12,fontWeight:700,minHeight:44}}>Save</button>
      </div>
    }>
      <ModalHeader th={th} title="Manage Task Types" icon="🏷️" onClose={onClose}/>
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
function LegacyManageHolidaysInline({project,onUpdateProject,members}){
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


function LegacyManageGroupsInline({project,onUpdateProject}){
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

function LegacyManageTypesInline({project,onUpdateProject}){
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

const __a6LegacyKeep = [
  LegacyChildRow,
  LegacyInlineAddForm,
  LegacyTaskModal,
  LegacyAddProjectModal,
  LegacyManageGroupsModal,
  LegacyManageTypesModal,
  LegacyManageHolidaysInline,
  LegacyManageGroupsInline,
  LegacyManageTypesInline,
];
void __a6LegacyKeep;