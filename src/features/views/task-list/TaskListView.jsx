import { useState, useEffect, useMemo, useRef } from "react";
import {
  useTheme,
  useProjectModal,
  useTaskFilter,
  useToast,
} from "../../../hooks/contexts.js";
import useBreakpoint from "../../../hooks/useBreakpoint.js";
import Avatar from "../../../components/primitives/Avatar.jsx";
import EmptyState from "../../../components/feedback/EmptyState.jsx";
import {
  TASK_TYPES,
  PRIORITIES,
  STATUSES,
  COLORS_P,
  COLORS_S,
  TYPE_META,
} from "../../../domain/constants/taskConstants.js";
import { collectAll } from "../../../domain/utils/taskTree.js";
import {
  deriveProjectGroups,
  deleteTaskFromProject,
  reorderTopLevelTasks,
  saveTaskToProject,
} from "../../../domain/services/taskService.js";
import { useProjectRole } from "../../auth/useProjectRole.js";
import { useCapabilities } from "../../auth/useCapabilities.js";
import { runAuthorized } from "../../auth/runAuthorized.js";
import { CAPABILITIES } from "../../../domain/policy/rbacPolicy.js";
import { guardedProps } from "../../auth/capabilityUi.js";
import { permissionDeniedTitle } from "../../auth/permissionDeniedTitle.js";
import { mkIS, mkSS } from "../viewStyles.js";
import { FilterPill } from "./FilterPill.jsx";
import {
  TV,
  listRowPaddingLeft,
  listConnectorLineLeft,
  listAddChildRowPaddingLeft,
  statusShortLabel,
  priorityShortLabel,
  listRowBorderAlpha,
  listTreeThreadStyle,
  taskCountPillStyle,
} from "../shared/taskViewTokens.js";

export default function TaskListView({project,members,onUpdateProject,csvHandlers}){
  const th=useTheme();
  const showToast=useToast();
  const role=useProjectRole(project);
  const {can}=useCapabilities(project);
  const canCreateTask=can(CAPABILITIES.TASK_CREATE);
  const canUpdateTask=can(CAPABILITIES.TASK_UPDATE);
  const canReorderTask=can(CAPABILITIES.TASK_REORDER);
  const canImportCsv=can(CAPABILITIES.CSV_IMPORT);
  const canExportCsv=can(CAPABILITIES.CSV_EXPORT);
  const createTaskGuard=guardedProps({allowed:canCreateTask,mode:"disable",actionLabel:"add tasks"});
  const tIS=mkIS(th), tSS=mkSS(th);
  const [search,setSearch]=useState("");
  const [filterS,setFilterS]=useState("All");
  const [filterP,setFilterP]=useState("All");
  const [filterType,setFilterType]=useState("All");
  const [filterAssignee,setFilterAssignee]=useState("All");
  const [filterOverdue,setFilterOverdue]=useState(false);
  const [mobileFilterOpen,setMobileFilterOpen]=useState(false);
  const mobileFilterRef=useRef(null);
  /** Desktop toolbar: narrow band uses one Filters menu instead of many pills */
  const [listDesktopFilterMenu,setListDesktopFilterMenu]=useState(false);
  const [desktopFilterOpen,setDesktopFilterOpen]=useState(false);
  const desktopFilterRef=useRef(null);
  const [hoverTaskId,setHoverTaskId]=useState(null);
  const [collapsed,setCollapsed]=useState({});  // group collapse state — empty = all open
  // Pre-expand all tasks that have children so the view is fully expanded by default
  const [expanded,setExpanded]=useState(()=>{
    const ids=collectAll(project.tasks).filter(t=>(t.children||[]).length>0).map(t=>t.id);
    return Object.fromEntries(ids.map(id=>[id,true]));
  });
  const pushModal=useProjectModal();
  const initFilter=useTaskFilter();
  const [,setModalRaw]=useState(null);
  useEffect(()=>{
    if(initFilter){
      if(initFilter.filterS)setFilterS(initFilter.filterS);
      if(initFilter.filterOverdue)setFilterOverdue(initFilter.filterOverdue);
    }
  },[]);
  useEffect(()=>{
    if(!mobileFilterOpen)return;
    const h=(e)=>{if(mobileFilterRef.current&&!mobileFilterRef.current.contains(e.target))setMobileFilterOpen(false);};
    document.addEventListener("mousedown",h);return()=>document.removeEventListener("mousedown",h);
  },[mobileFilterOpen]);
  useEffect(()=>{
    if(!desktopFilterOpen)return;
    const h=(e)=>{if(desktopFilterRef.current&&!desktopFilterRef.current.contains(e.target))setDesktopFilterOpen(false);};
    document.addEventListener("mousedown",h);return()=>document.removeEventListener("mousedown",h);
  },[desktopFilterOpen]);
  const setModal=(m)=>{
    if(m){
      const isEdit=m.mode==="edit";
      if(isEdit&&!canUpdateTask)return;
      if(!isEdit&&!canCreateTask)return;
    }
    setModalRaw(m);
    if(m)pushModal&&pushModal({m,project,groups,taskTypes,typeMeta,members,
      onSave:(form)=>{saveTask(form,m.parentId,m);setModalRaw(null);pushModal&&pushModal(null);},
      onDelete:(id)=>{deleteTask(id);setModalRaw(null);pushModal&&pushModal(null);},
      onClose:()=>{setModalRaw(null);pushModal&&pushModal(null);}});
    else pushModal&&pushModal(null);
  };
  const groups=useMemo(()=>deriveProjectGroups(project),[project]);
  const taskTypes=project.taskTypes||TASK_TYPES;
  const typeMeta=project.typeMeta||TYPE_META;
  const memberMap=useMemo(()=>{const m={};members.forEach(x=>m[x.id]=x);return m;},[members]);

  // ── Drag-to-reorder state ──
  const [dragId,setDragId]=useState(null);      // id of task being dragged
  const [dragOverId,setDragOverId]=useState(null); // id of task being hovered over
  const dragGroup=useRef(null);                  // group of the dragged task

  const startDrag=(e,t)=>{
    if(!canReorderTask)return;
    e.preventDefault();
    e.stopPropagation();
    setDragId(t.id);
    dragGroup.current=t.group||"General";
    const onUp=()=>{
      setDragId(id=>{
        setDragOverId(overId=>{
          if(id&&overId&&id!==overId){
            const next=runAuthorized(
              ()=>reorderTopLevelTasks(project,id,overId,role),
              (err)=>showToast(err.message||"You do not have permission for this action.","error")
            );
            if(next) onUpdateProject(next);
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
    const next=runAuthorized(
      ()=>saveTaskToProject({project,form,modal:m,parentId,groups,role}),
      (err)=>showToast(err.message||"You do not have permission for this action.","error")
    );
    if(next) onUpdateProject(next);
  };
  const deleteTask=(id)=>{
    const next=runAuthorized(
      ()=>deleteTaskFromProject(project,id,role),
      (err)=>showToast(err.message||"You do not have permission for this action.","error")
    );
    if(next) onUpdateProject(next);
  };
  const toggleExpand=(id)=>setExpanded(e=>({...e,[id]:!e[id]}));
  const renderRows=(tasks,depth=0)=>tasks.map((t)=>{
    const meta=(typeMeta||TYPE_META)[t.type]||(typeMeta||TYPE_META).Task||TYPE_META.Task;
    const m=memberMap[t.assigneeId];
    const hasKids=(t.children||[]).length>0;
    const isExp=expanded[t.id];
    const pl=listRowPaddingLeft(depth);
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
        <div className="row-hover task-list-row"
          style={{display:"flex",alignItems:"center",
            padding:`0 16px 0 ${pl}px`,
            minHeight:depth===0?46:40,
            borderBottom:`1px solid ${th.border}${listRowBorderAlpha(depth)}`,
            background:dragId===t.id?"rgba(96,165,250,0.06)":depth>0?(th.night?"rgba(255,255,255,0.02)":"rgba(0,0,0,0.015)"):"transparent",
            borderTop:dragOverId===t.id&&dragId!==t.id?`2px solid ${th.accent}`:"2px solid transparent",
            cursor:"pointer",gap:0,transition:"background .12s,opacity .12s",
            opacity:dragId===t.id?0.5:1,
          }}
          onMouseEnter={()=>{setHoverTaskId(t.id);if(dragId&&depth===0&&(t.group||"General")===dragGroup.current)setDragOverId(t.id);}}
          onMouseLeave={()=>{setHoverTaskId(null);if(dragId)setDragOverId(null);}}
          title={canUpdateTask?undefined:permissionDeniedTitle("edit tasks")}
          onClick={()=>setModal({mode:"edit",task:t})}>

          {/* Drag handle — depth 0, desktop only */}
          {depth===0&&!isSmall&&!toolbarCompact?(
            <div
              onMouseDown={e=>startDrag(e,t)}
              onClick={e=>e.stopPropagation()}
              style={{width:TV.dragHandleWidth,height:30,display:"flex",alignItems:"center",justifyContent:"center",
                cursor:"grab",flexShrink:0,marginLeft:-4,marginRight:4,
                color:th.textFaint,opacity:hoverTaskId===t.id?1:0.22,userSelect:"none",transition:"opacity .15s ease"}}
              title="Drag to reorder">
              <svg width="10" height="14" viewBox="0 0 10 14" fill="currentColor">
                <circle cx="2.5" cy="2.5" r="1.5"/><circle cx="7.5" cy="2.5" r="1.5"/>
                <circle cx="2.5" cy="7" r="1.5"/><circle cx="7.5" cy="7" r="1.5"/>
                <circle cx="2.5" cy="11.5" r="1.5"/><circle cx="7.5" cy="11.5" r="1.5"/>
              </svg>
            </div>
          ):(
            <div style={{width:depth===0&&!isSmall&&!toolbarCompact?TV.dragHandleWidth:0,flexShrink:0}}/>
          )}
          <div style={{width:TV.chevronMinWidth,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}
            onClick={hasKids?e=>{e.stopPropagation();toggleExpand(t.id);}:undefined}>
            {hasKids
              ?<span style={{color:th.textFaint,fontSize:TV.listChevronFontSize,cursor:"pointer",userSelect:"none",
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
                opacity:isDone?0.9:1,
              }}>{t.name}</span>
              {hasKids&&(
                <span style={taskCountPillStyle(th,{mini:true})}>
                  {doneSubs}/{(t.children||[]).length}
                </span>
              )}
            </div>
            {t.startDate&&t.endDate&&(depth>0||isSmall||toolbarCompact)&&(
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

          {/* Progress mini-bar — hidden when toolbar is mid-width */}
          {!(isSmall||toolbarCompact)&&!listHideProgress&&depth===0&&(
            <div style={{width:66,flexShrink:0,paddingRight:14,display:"flex",flexDirection:"column",gap:2,alignItems:"flex-end"}}>
              <span style={{fontSize:9,color:th.textFaint,fontWeight:600}}>{t.progress||0}%</span>
              <div style={{width:52,height:3,borderRadius:2,background:th.night?"rgba(255,255,255,0.1)":th.border,overflow:"hidden"}}>
                <div style={{width:`${t.progress||0}%`,height:"100%",borderRadius:2,
                  background:isDone?"#22c55e":meta.color,transition:"width .3s"}}/>
              </div>
            </div>
          )}
          {!(isSmall||toolbarCompact)&&!listHideProgress&&depth>0&&<div style={{width:66,flexShrink:0}}/>}

          {/* Assignee — optional avatar-only when toolbar is tight */}
          {!(isSmall||toolbarCompact)&&(
            <div style={{
              width:listAssigneeAvatarOnly?48:140,flexShrink:0,display:"flex",alignItems:"center",
              gap:listAssigneeAvatarOnly?0:6,justifyContent:"flex-end",
              paddingRight:listAssigneeAvatarOnly?8:14,
            }}>
              {m?<>
                <span title={listAssigneeAvatarOnly?m.name:undefined} style={{display:"inline-flex"}}>
                  <Avatar name={m.avatar} color={m.color} size={20}/>
                </span>
                {!listAssigneeAvatarOnly&&(
                  <span style={{fontSize:11,color:th.textMuted,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",maxWidth:90}}>{m.name}</span>
                )}
              </>:<span style={{fontSize:11,color:th.textFaint}}>—</span>}
            </div>
          )}

          {/* Priority — dot + letter; full label in title */}
          <div style={{width:48,flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center"}} title={t.priority}>
            <span style={{display:"inline-flex",alignItems:"center",gap:4,
              padding:"2px 7px",borderRadius:20,
              background:prioColor+"14",
              fontSize:9,fontWeight:700,color:prioColor,
              whiteSpace:"nowrap"}}>
              <div style={{width:5,height:5,borderRadius:"50%",background:prioColor,flexShrink:0}}/>
              {priorityShortLabel(t.priority)}
            </span>
          </div>

          {/* Status — compact text; full status in title */}
          <div style={{width:74,flexShrink:0,display:"flex",justifyContent:"flex-end"}} title={t.status}>
            <span style={{display:"inline-flex",alignItems:"center",gap:4,
              padding:"3px 8px",borderRadius:20,
              fontSize:9,fontWeight:600,
              background:sp.bg,color:sp.color,
              whiteSpace:"nowrap",maxWidth:"100%",overflow:"hidden",textOverflow:"ellipsis"}}>
              {statusShortLabel(t.status)}
            </span>
          </div>

          {/* Add child — always visible on touch/compact; desktop shows on row hover */}
          <button title="Add child task"
            onClick={e=>{e.stopPropagation();setModal({mode:"newChild",parentId:t.id,parentType:t.type});}}
            className="btn-ghost"
            style={{background:"none",border:"none",color:th.textFaint,cursor:"pointer",
              fontSize:15,padding:"2px 4px",borderRadius:4,lineHeight:1,marginLeft:4,flexShrink:0,width:22,
              display:"flex",alignItems:"center",justifyContent:"center",
              opacity:isSmall||toolbarCompact||hoverTaskId===t.id?1:0,pointerEvents:isSmall||toolbarCompact||hoverTaskId===t.id?"auto":"none",
              transition:"opacity .14s ease"}}>+</button>
        </div>

        {/* Children */}
        {isExp&&hasKids&&(
          <div style={{position:"relative"}}>
            <div style={{position:"absolute",left:listConnectorLineLeft(depth),top:0,bottom:8,...listTreeThreadStyle(th)}}/>
            {renderRows(t.children||[],depth+1)}
            <div className="btn-ghost"
              style={{padding:`5px 16px 5px ${listAddChildRowPaddingLeft(depth)}px`,cursor:"pointer",
                display:"flex",alignItems:"center",gap:5,
                borderBottom:`1px solid ${th.border}${listRowBorderAlpha(depth + 1)}`}}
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
  /** Desktop-only: between full and <900px toolbar — drop Progress, then assignee name */
  const [listHideProgress,setListHideProgress]=useState(false);
  const [listAssigneeAvatarOnly,setListAssigneeAvatarOnly]=useState(false);
  const [csvOpen,setCsvOpen]=useState(false);
  const csvRef=useRef(null);
  useEffect(()=>{
    const el=toolbarRef.current; if(!el)return;
    const apply=(w)=>{
      setToolbarCompact(w<900);
      const desktopWide=w>=900;
      setListDesktopFilterMenu(desktopWide&&w<1200);
      if(!desktopWide||w>=1200)setDesktopFilterOpen(false);
      if(w>=900){
        setListHideProgress(w<1060);
        setListAssigneeAvatarOnly(w<1000);
      }else{
        setListHideProgress(false);
        setListAssigneeAvatarOnly(false);
      }
    };
    const ro=new ResizeObserver(([e])=>apply(e.contentRect.width));
    ro.observe(el);
    apply(el.getBoundingClientRect().width);
    return()=>ro.disconnect();
  },[]);
  useEffect(()=>{
    if(!csvOpen)return;
    const h=(e)=>{if(csvRef.current&&!csvRef.current.contains(e.target))setCsvOpen(false);};
    document.addEventListener("mousedown",h);return()=>document.removeEventListener("mousedown",h);
  },[csvOpen]);

  const anyFilter=filterType!=="All"||filterS!=="All"||filterP!=="All"||filterAssignee!=="All"||search||filterOverdue;
  const filterDimCount=[filterType,filterS,filterP,filterAssignee].filter(v=>v!=="All").length+(filterOverdue?1:0);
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
              Filter{filterDimCount>0&&<span style={{background:th.accent,color:"#fff",borderRadius:20,fontSize:9,fontWeight:700,padding:"1px 5px",marginLeft:2}}>{filterDimCount}</span>}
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

        {/* Desktop: filter pills — or one Filters menu when toolbar is mid-width */}
        {!(isSmall||toolbarCompact)&&(<>
          <div style={{width:1,height:18,background:th.border,flexShrink:0}}/>
          {listDesktopFilterMenu?(
            <div style={{flex:1,minWidth:0,display:"flex",alignItems:"center"}}>
            <div ref={desktopFilterRef} style={{position:"relative",flexShrink:0}}>
              <button type="button" onClick={()=>setDesktopFilterOpen(v=>!v)}
                style={{height:30,padding:"0 12px",borderRadius:20,display:"flex",alignItems:"center",gap:6,
                  border:`1px solid ${(desktopFilterOpen||filterDimCount>0)?th.accent:th.border}`,
                  background:(desktopFilterOpen||filterDimCount>0)?th.accent+"12":"none",
                  color:(desktopFilterOpen||filterDimCount>0)?th.accent:th.textMuted,
                  cursor:"pointer",fontSize:11,fontWeight:500,transition:"all .15s"}}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="4" y1="6" x2="20" y2="6"/><line x1="8" y1="12" x2="16" y2="12"/><line x1="11" y1="18" x2="13" y2="18"/></svg>
                Filters
                {filterDimCount>0&&<span style={{background:th.accent,color:"#fff",borderRadius:20,fontSize:9,fontWeight:700,padding:"1px 6px",marginLeft:1}}>{filterDimCount}</span>}
              </button>
              {desktopFilterOpen&&(
                <div style={{position:"absolute",left:0,top:"calc(100% + 6px)",zIndex:9000,width:240,
                  background:th.cardBg,border:`1px solid ${th.border}`,borderRadius:12,
                  boxShadow:"0 8px 30px rgba(0,0,0,.15)",padding:"6px",animation:"fadeIn .12s ease"}}>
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
                    <button type="button" onClick={()=>setFilterOverdue(v=>!v)}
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
                      <button type="button" onClick={()=>{clearFilters();setDesktopFilterOpen(false);}}
                        style={{width:"100%",height:30,borderRadius:7,border:`1px solid ${th.accent}`,
                          background:th.accent+"15",color:th.accent,cursor:"pointer",fontSize:11,fontWeight:600}}>
                        Clear All Filters
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
            </div>
          ):(
            <div style={{display:"flex",gap:5,alignItems:"center",flex:1,minWidth:0,flexWrap:"nowrap"}}>
              <FilterPill label="Type"     value={filterType}     opts={taskTypes} onChange={setFilterType}     th={th}/>
              <FilterPill label="Status"   value={filterS}        opts={STATUSES}  onChange={setFilterS}        th={th} colorMap={COLORS_S}/>
              <FilterPill label="Priority" value={filterP}        opts={PRIORITIES} onChange={setFilterP}       th={th} colorMap={COLORS_P}/>
              <FilterPill label="Assignee" value={filterAssignee} opts={members.map(m=>({v:m.id,l:m.name}))} onChange={setFilterAssignee} th={th}/>
              <button type="button" onClick={()=>setFilterOverdue(v=>!v)}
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
                <button type="button" onClick={clearFilters}
                  style={{height:28,padding:"0 10px",borderRadius:20,border:`1px solid ${th.accent}`,
                    background:th.accent+"15",color:th.accent,cursor:"pointer",
                    fontSize:11,fontWeight:600,flexShrink:0,display:"flex",alignItems:"center",gap:4}}>
                  <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                  Clear
                </button>
              )}
            </div>
          )}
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
          {csvHandlers&&!(isSmall||toolbarCompact)&&(canImportCsv||canExportCsv)&&(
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
                    canImportCsv&&{label:"Import Tasks",isImport:true,onChange:csvHandlers.importTasks},
                    canExportCsv&&{label:"Export Tasks",onClick:csvHandlers.exportTasks},
                    canImportCsv&&{label:"Tasks Template",onClick:csvHandlers.templateTasks},
                  ].filter(Boolean).map(item=>(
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
          )}
        </>)}
      </div>

      {/* ── Column headers ── */}
      <div style={{display:"flex",alignItems:"center",padding:"0 16px",height:32,
        borderBottom:`1px solid ${th.border}`,
        background:th.night?"rgba(255,255,255,0.02)":th.panelBg||"rgba(0,0,0,0.02)",
        flexShrink:0,gap:0}}>
        {/* drag handle + expand + colorbar+icon */}
        <div style={{width:!(isSmall||toolbarCompact)?TV.dragHandleWidth+TV.chevronMinWidth+TV.typeBarIconCluster:TV.chevronMinWidth+TV.typeBarIconCluster,flexShrink:0}}/>
        {/* Name */}
        <div style={{flex:1}}>
          <span style={{color:th.textFaint,fontSize:10,fontWeight:700,textTransform:"uppercase",letterSpacing:.8}}>Name</span>
        </div>
        {/* Due date: width:88 */}
        {!(isSmall||toolbarCompact)&&<div style={{width:88,flexShrink:0,textAlign:"center"}}>
          <span style={{color:th.textFaint,fontSize:10,fontWeight:700,textTransform:"uppercase",letterSpacing:.8}}>Due</span>
        </div>}
        {/* Progress: width:66 */}
        {!(isSmall||toolbarCompact)&&!listHideProgress&&<div style={{width:66,flexShrink:0,textAlign:"center"}}>
          <span style={{color:th.textFaint,fontSize:10,fontWeight:700,textTransform:"uppercase",letterSpacing:.8}}>Progress</span>
        </div>}
        {/* Assignee */}
        {!(isSmall||toolbarCompact)&&<div style={{width:listAssigneeAvatarOnly?48:140,flexShrink:0,textAlign:"center"}}>
          <span style={{color:th.textFaint,fontSize:10,fontWeight:700,textTransform:"uppercase",letterSpacing:.8}} title={listAssigneeAvatarOnly?"Hover avatar for name":undefined}>
            {listAssigneeAvatarOnly?"Who":"Assignee"}
          </span>
        </div>}
        {/* Priority */}
        <div style={{width:48,flexShrink:0,textAlign:"center"}}>
          <span style={{color:th.textFaint,fontSize:10,fontWeight:700,textTransform:"uppercase",letterSpacing:.8}}>Priority</span>
        </div>
        {/* Status */}
        <div style={{width:74,flexShrink:0,textAlign:"center"}}>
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
            <div style={{display:"flex",alignItems:"center",gap:8,padding:`${TV.groupHeaderPaddingY}px ${TV.groupHeaderPaddingX}px`,
              background:th.night?"rgba(255,255,255,0.03)":"rgba(0,0,0,0.025)",
              cursor:"pointer",borderBottom:`1px solid ${th.border}${listRowBorderAlpha(0)}`,userSelect:"none"}}
              onClick={()=>setCollapsed(c=>({...c,[grp]:!c[grp]}))}>
              <span style={{color:th.textFaint,fontSize:9,transition:"transform .15s",display:"inline-block",
                transform:collapsed[grp]?"rotate(-90deg)":"rotate(0deg)"}}>▼</span>
              <span style={{fontWeight:700,fontSize:11,color:th.textMuted,textTransform:"uppercase",letterSpacing:1}}>{grp}</span>
              <span style={taskCountPillStyle(th,{subtle:true})}>{tasks.length}</span>
              <div style={{flex:1,height:1,background:th.night?"rgba(255,255,255,0.07)":th.border,marginLeft:4}}/>
            </div>
            {!collapsed[grp]&&renderRows(tasks)}
            {!collapsed[grp]&&(
              <div
                className="task-list-add-link"
                title={createTaskGuard.title}
                style={{padding:"7px 14px 9px 28px",cursor:canCreateTask?"pointer":"not-allowed",display:"flex",alignItems:"center",gap:6,opacity:canCreateTask?1:0.55}}
                onClick={()=>setModal({mode:"new",defaultGroup:grp})}>
                <span style={{color:th.textMuted,fontSize:11,fontWeight:500,letterSpacing:.02}}>+ Add task to this group</span>
              </div>
            )}
          </div>
          );})}
        {filteredTop.length===0&&(
<EmptyState th={th} type="tasks" title="No tasks yet" subtitle="Create your first task to start tracking work" action={canCreateTask?()=>setModal({mode:"new"}):undefined} actionLabel="+ New Task"/>
        )}
      </div>

    </div>
  );
}
