import { useState, useEffect, useMemo, useRef } from "react";
import {
  useTheme,
  useProjectModal,
  useToast,
} from "../../../hooks/contexts.js";
import useBreakpoint from "../../../hooks/useBreakpoint.js";
import Avatar from "../../../components/primitives/Avatar.jsx";
import {
  TASK_TYPES,
  TYPE_META,
  ROW_H,
  HEADER_H,
} from "../../../domain/constants/taskConstants.js";
import { LEAVE_COLORS, REGION_COLORS } from "../../../domain/constants/holidayConstants.js";
import {
  BASE_DATE,
  WEEK_START_OFFSET,
  toISO,
  parseDate,
  daysFromBase,
  getToday,
  addCalendarDays,
  taskStartDay,
  taskEndDay,
  taskCalendarSpan,
  monthViewBarWidth,
} from "../../../domain/utils/dateUtils.js";
import { collectAll } from "../../../domain/utils/taskTree.js";
import { mkIS } from "../viewStyles.js";
import { AssigneeFilterButton } from "./AssigneeFilterButton.jsx";
import { LABEL_W, MONTHS, dateAt, firstDayOfMonth, ZOOM_CONFIG } from "./ganttTimelineConstants.js";
import { countTaskWorkingDays } from "../../../domain/services/ganttService.js";
import { deleteTaskFromProject, saveTaskToProject, updateProjectTaskById } from "../../../domain/services/taskService.js";
import { ganttLabelPaddingLeft, TV, listRowBorderAlpha, taskCountPillStyle } from "../shared/taskViewTokens.js";
import { useProjectRole } from "../../auth/useProjectRole.js";
import { useCapabilities } from "../../auth/useCapabilities.js";
import { runAuthorized } from "../../auth/runAuthorized.js";
import { CAPABILITIES } from "../../../domain/policy/rbacPolicy.js";

export function GanttPanel({project,members,onUpdateProject,compact=false,hideLabelColumn=false,collapsed:collapsedProp,setCollapsed:setCollapsedProp,grpCollapsed:grpCollapsedProp,setGrpCollapsed:setGrpCollapsedProp,taskPanelVisible,setModal:setModalProp,draftTask,filterAssignee:filterAssigneeProp,setFilterAssignee:setFilterAssigneeProp,search:searchProp,setSearch:setSearchProp,taskPanelScrollRef,timelineScrollRef,scrollSyncingRef,onManageGroups,onManageTypes,onTimelineScroll}){
  const th=useTheme();
  const showToast=useToast();
  const role=useProjectRole(project);
  const {can}=useCapabilities(project);
  const canCreateTask=can(CAPABILITIES.TASK_CREATE);
  const canUpdateTask=can(CAPABILITIES.TASK_UPDATE);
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
  const [,setModalInternal]=useState(null);
  const pushModal=useProjectModal();
  const setModalBase=setModalProp||setModalInternal;
  const setModal=(m)=>{
    if(m){
      const isEdit=m.mode==="edit";
      if(isEdit&&!canUpdateTask)return;
      if(!isEdit&&!canCreateTask)return;
    }
    setModalBase(m);
    if(!setModalProp){
      if(m)pushModal&&pushModal({m,project,groups:allGroups.length?allGroups:["General"],taskTypes,typeMeta,members,
        onSave:(form)=>{saveTask(form,m.parentId,m);setModalBase(null);pushModal&&pushModal(null);},
        onDelete:(id)=>{deleteTask(id);setModalBase(null);pushModal&&pushModal(null);},
        onClose:()=>{setModalBase(null);pushModal&&pushModal(null);}});
      else pushModal&&pushModal(null);
    }
  };
  const beginBarDrag=(payload)=>{
    if(!canUpdateTask)return;
    setDragging(payload);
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

    const getClientX=(e)=>e.touches?e.touches[0].clientX:e.clientX;

    const onMove=(e)=>{
      if(e.cancelable)e.preventDefault();
      const dd=Math.round((getClientX(e)-dragging.startX)*daysPerPx);
      const updatedProject=runAuthorized(
        ()=>updateProjectTaskById(project,dragging.id,t=>{
          if(dragging.dtype==="move"){
            const newStart=addCalendarDays(dragging.origStart,dd);
            const span=taskCalendarSpan({startDate:dragging.origStart,endDate:dragging.origEnd});
            const newEnd=addCalendarDays(newStart,span-1);
            return{...t,startDate:newStart,endDate:newEnd,duration:countTaskWorkingDays({project,task:t,member:memberMap[t.assigneeId],startDate:newStart,endDate:newEnd})};
          }
          if(dragging.dtype==="resize-start"){
            const newStart=addCalendarDays(dragging.origStart,dd);
            if(newStart<=dragging.origEnd)
              return{...t,startDate:newStart,duration:countTaskWorkingDays({project,task:t,member:memberMap[t.assigneeId],startDate:newStart,endDate:dragging.origEnd})};
            return t;
          }
          if(dragging.dtype==="resize-end"){
            const newEnd=addCalendarDays(dragging.origEnd,dd);
            if(newEnd>=dragging.origStart)
              return{...t,endDate:newEnd,duration:countTaskWorkingDays({project,task:t,member:memberMap[t.assigneeId],startDate:dragging.origStart,endDate:newEnd})};
            return t;
          }
          return t;
        },role),
        (err)=>showToast(err.message||"You do not have permission for this action.","error")
      );
      if(updatedProject) onUpdateProject(updatedProject);
      else setDragging(null);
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
  },[dragging,project,onUpdateProject,zoom,role,showToast]);

  const toggleCollapse=(id)=>setCollapsed(prev=>{
    const next=new Set(prev);
    next.has(id)?next.delete(id):next.add(id);
    return next;
  });

  const saveTask=(form,parentId,m)=>{
    const next=runAuthorized(
      ()=>saveTaskToProject({project,form,modal:m,parentId,role}),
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
  const todayOffset=unit==="day"
    ?(today-dayViewStartDay)*blockW
    :unit==="week"
      ?((today-weekViewStartDay)/daysPerBlock)*blockW
    :unit==="month"
      ?(()=>{const d=dateAt(today);const mi=(d.getFullYear()-BASE_DATE.getFullYear())*12+(d.getMonth()-BASE_DATE.getMonth());const daysInMonth=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();return(mi+(d.getDate()-1)/daysInMonth)*blockW;})()
    :(today/daysPerBlock)*blockW;
  const todayInRange=todayOffset>=0&&todayOffset<=timelineW;
  const todayLineLeft=todayInRange?todayOffset:-999;
  const scrollToToday=()=>{
    const el=scrollRef.current;
    if(!el||!todayInRange)return;
    el.scrollTo({left:Math.max(0,todayLineLeft-(el.clientWidth/2)),behavior:"smooth"});
  };

  const {isMobile}=useBreakpoint();
  const [toolbarOpen,setToolbarOpen]=useState(false); // mobile overflow menu
  /** Desktop: narrow toolbar — one View menu instead of zoom + deps + today */
  const ganttToolbarRef=useRef(null);
  const [ganttUseViewMenu,setGanttUseViewMenu]=useState(false);
  const [ganttViewMenuOpen,setGanttViewMenuOpen]=useState(false);
  const ganttViewMenuRef=useRef(null);
  useEffect(()=>{
    const el=ganttToolbarRef.current;
    if(!el)return;
    const apply=(w)=>{
      const useMenu=!isMobile&&w<1140;
      setGanttUseViewMenu(useMenu);
      if(!useMenu)setGanttViewMenuOpen(false);
    };
    const ro=new ResizeObserver(([e])=>apply(e.contentRect.width));
    ro.observe(el);
    apply(el.getBoundingClientRect().width);
    return()=>ro.disconnect();
  },[isMobile]);
  useEffect(()=>{
    if(!ganttViewMenuOpen)return;
    const h=(e)=>{
      if(ganttViewMenuRef.current&&!ganttViewMenuRef.current.contains(e.target))setGanttViewMenuOpen(false);
    };
    document.addEventListener("mousedown",h);
    return()=>document.removeEventListener("mousedown",h);
  },[ganttViewMenuOpen]);

  return(
    <div style={{display:"flex",flexDirection:"column",height:"100%",overflow:"hidden"}}>

      {/* ── Toolbar ── */}
      <div ref={ganttToolbarRef} style={{padding:"8px 14px",borderBottom:`1px solid ${th.border}`,display:"flex",alignItems:"center",gap:8,flexShrink:0,background:th.cardBg,position:"relative",zIndex:20}}>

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
            <AssigneeFilterButton members={members} filterAssignee={filterAssignee} setFilterAssignee={setFilterAssignee} th={th} compactLabel={ganttUseViewMenu}/>
            <div style={{width:1,height:18,background:th.border,flexShrink:0}}/>
            {!compact&&!ganttUseViewMenu&&(
              <div style={{display:"flex",gap:2,background:th.inputBg,borderRadius:20,padding:"3px",border:`1px solid ${th.border}`,flexShrink:0}}>
                {["Day","Week","Month"].map(z=>(
                  <button key={z} type="button" onClick={()=>setZoom(z)}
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
            {!compact&&!ganttUseViewMenu&&(
              <button type="button" onClick={()=>setShowDeps(v=>!v)}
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
            {!compact&&!ganttUseViewMenu&&(
              <button
                type="button"
                title={todayInRange?"Scroll to today":"Today is outside this timeline"}
                disabled={!todayInRange}
                onClick={scrollToToday}
                style={{
                  display:"flex",alignItems:"center",gap:5,
                  padding:"0 10px",height:30,borderRadius:8,flexShrink:0,
                  border:`1px solid ${th.border}`,
                  background:"none",
                  color:todayInRange?th.textMuted:th.textFaint,
                  cursor:todayInRange?"pointer":"not-allowed",fontSize:11,fontWeight:500,
                  transition:"all .12s",
                }}
                className="btn-ghost">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
                </svg>
                Today
              </button>
            )}
            {!compact&&ganttUseViewMenu&&(
              <div ref={ganttViewMenuRef} style={{position:"relative",flexShrink:0}}>
                <button type="button" aria-label="Gantt view options" aria-expanded={ganttViewMenuOpen} onClick={()=>setGanttViewMenuOpen(v=>!v)}
                  style={{height:30,padding:"0 12px",borderRadius:20,display:"flex",alignItems:"center",gap:6,
                    border:`1px solid ${ganttViewMenuOpen?th.accent:th.border}`,
                    background:ganttViewMenuOpen?th.accent+"12":"none",
                    color:ganttViewMenuOpen?th.accent:th.textMuted,
                    cursor:"pointer",fontSize:11,fontWeight:500,transition:"all .15s"}}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="4" y1="6" x2="20" y2="6"/><line x1="8" y1="12" x2="16" y2="12"/><line x1="11" y1="18" x2="13" y2="18"/>
                  </svg>
                  View
                </button>
                {ganttViewMenuOpen&&(
                  <div style={{position:"absolute",left:0,top:"calc(100% + 6px)",zIndex:600,width:220,
                    background:th.cardBg,border:`1px solid ${th.border}`,borderRadius:12,
                    boxShadow:"0 8px 30px rgba(0,0,0,.15)",padding:"6px",animation:"fadeIn .12s ease"}}>
                    <div style={{padding:"4px 8px 3px",fontSize:9,fontWeight:700,color:th.textFaint,textTransform:"uppercase",letterSpacing:.6}}>Zoom</div>
                    {["Day","Week","Month"].map(z=>(
                      <button key={z} type="button" onClick={()=>{setZoom(z);setGanttViewMenuOpen(false);}}
                        style={{width:"100%",padding:"7px 10px",border:"none",
                          background:zoom===z?th.accent+"15":"none",
                          color:zoom===z?th.accent:th.textPrimary,
                          cursor:"pointer",fontSize:12,textAlign:"left",borderRadius:7,fontWeight:zoom===z?600:400}}>
                        {z}
                      </button>
                    ))}
                    <div style={{height:1,background:th.border,margin:"5px 8px"}}/>
                    <button type="button" onClick={()=>setShowDeps(v=>!v)}
                      style={{width:"100%",padding:"7px 10px",border:"none",background:showDeps?th.accent+"12":"none",
                        color:showDeps?th.accent:th.textPrimary,cursor:"pointer",fontSize:12,textAlign:"left",borderRadius:7,
                        display:"flex",alignItems:"center",gap:8,fontWeight:showDeps?600:400}}>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
                      </svg>
                      Dependency arrows{showDeps?" — on":" — off"}
                    </button>
                    <button type="button"
                      disabled={!todayInRange}
                      onClick={()=>{
                        scrollToToday();
                        setGanttViewMenuOpen(false);
                      }}
                      className="row-hover"
                      style={{width:"100%",padding:"7px 10px",border:"none",background:"none",
                        color:todayInRange?th.textPrimary:th.textFaint,
                        cursor:todayInRange?"pointer":"not-allowed",fontSize:12,textAlign:"left",borderRadius:7,
                        display:"flex",alignItems:"center",gap:8,marginTop:2}}>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
                      </svg>
                      Scroll to today
                    </button>
                  </div>
                )}
              </div>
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
              {flatRows.map((row)=>{
                const rh=rowH(row);
                if(row.type==="group"){
                  const gCount=(grouped[row.key]||[]).length;
                  return(
                    <div key={row.key}
                      style={{height:rh,display:"flex",alignItems:"center",padding:"0 10px",gap:6,
                        background:th.cardBg,borderBottom:`1px solid ${th.border}33`,cursor:"pointer",userSelect:"none"}}
                      onClick={()=>setGrpCollapsed(c=>({...c,[row.key]:!c[row.key]}))}>
                      <span style={{color:th.textFaint,fontSize:8}}>{grpCollapsed[row.key]?"▶":"▼"}</span>
                      <span style={{color:th.textSub,fontSize:10,fontWeight:700,textTransform:"uppercase",letterSpacing:.8,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{row.label}</span>
                      <span style={taskCountPillStyle(th,{subtle:true})}>{gCount}</span>
                    </div>
                  );
                }
                const t=row.task, depth=row.depth||0;
                const meta=(typeMeta||TYPE_META)[t.type]||(typeMeta||TYPE_META).Task||TYPE_META.Task;
                const hasKids=(t.children||[]).length>0;
                const isCollapsed=collapsed.has(t.id);
                const m=memberMap[t.assigneeId];
                return(
                  <div key={t.id+"_lbl"} className="row-hover task-list-row"
                    style={{height:rh,display:"flex",alignItems:"center",
                      paddingLeft:ganttLabelPaddingLeft(depth),paddingRight:6,gap:5,
                      borderBottom:`1px solid ${th.border}${listRowBorderAlpha(depth)}`,
                      background:depth===0?th.rowBg0:depth===1?th.rowBg1:th.rowBg2}}>
                    <span style={{width:TV.chevronMinWidth,flexShrink:0,cursor:hasKids?"pointer":"default",color:meta.color,fontSize:TV.denseChevronFontSize,userSelect:"none",display:"inline-flex",alignItems:"center",justifyContent:"center"}}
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
                    <button type="button" title="Add child" aria-label="Add child task" onClick={()=>setModal({mode:"newChild",parentId:t.id,parentType:t.type})}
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
                return flatRows.map((row)=>{
                  const rh=rowH(row);
                  const y=yOffset;
                  yOffset+=rh;

                  if(row.type==="group"){
                    return(
                      <div key={row.key} style={{position:"absolute",top:y,left:0,right:0,height:rh,
                        background:th.night?"rgba(255,255,255,0.03)":"rgba(0,0,0,0.03)",
                        borderBottom:`1px solid ${th.border}33`,zIndex:3,
                        display:"flex",alignItems:"center",paddingLeft:TV.ganttLabelIndentBase,gap:6}}>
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
                        borderBottom:`1px solid ${th.border}${listRowBorderAlpha(depth)}`}}>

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
                          onMouseDown={e=>{e.stopPropagation();e.preventDefault();beginBarDrag({id:tData.id,dtype:"move",startX:e.clientX,origStart:tData.startDate,origEnd:tData.endDate});}}
                          onTouchStart={e=>{e.stopPropagation();beginBarDrag({id:tData.id,dtype:"move",startX:e.touches[0].clientX,origStart:tData.startDate,origEnd:tData.endDate});}}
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
                          onMouseDown={e=>{e.stopPropagation();e.preventDefault();beginBarDrag({id:tData.id,dtype:"move",startX:e.clientX,origStart:tData.startDate,origEnd:tData.endDate});}}
                          onTouchStart={e=>{e.stopPropagation();beginBarDrag({id:tData.id,dtype:"move",startX:e.touches[0].clientX,origStart:tData.startDate,origEnd:tData.endDate});}}
                          onDoubleClick={()=>setModal({mode:"edit",task:tData})}>

                          {/* Left resize handle */}
                          <div style={{position:"absolute",left:0,top:0,width:isMobile?16:8,height:"100%",
                            cursor:"ew-resize",zIndex:5,flexShrink:0,touchAction:"none",
                            display:"flex",alignItems:"center",justifyContent:"center"}}
                            onMouseDown={e=>{e.stopPropagation();e.preventDefault();beginBarDrag({id:tData.id,dtype:"resize-start",startX:e.clientX,origStart:tData.startDate,origEnd:tData.endDate});}}
                            onTouchStart={e=>{e.stopPropagation();beginBarDrag({id:tData.id,dtype:"resize-start",startX:e.touches[0].clientX,origStart:tData.startDate,origEnd:tData.endDate});}}>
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
                            onMouseDown={e=>{e.stopPropagation();e.preventDefault();beginBarDrag({id:tData.id,dtype:"resize-end",startX:e.clientX,origStart:tData.startDate,origEnd:tData.endDate});}}
                            onTouchStart={e=>{e.stopPropagation();beginBarDrag({id:tData.id,dtype:"resize-end",startX:e.touches[0].clientX,origStart:tData.startDate,origEnd:tData.endDate});}}>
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
