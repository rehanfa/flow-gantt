import { useState, useEffect, useRef } from "react";
import { useTheme, useProjectModal } from "../../../hooks/contexts.js";
import useBreakpoint from "../../../hooks/useBreakpoint.js";
import { TASK_TYPES, TYPE_META } from "../../../domain/constants/taskConstants.js";
import { uid, updateById, deleteById, addChild, normalizeTaskTree } from "../../../domain/utils/taskTree.js";
import { GanttPanel } from "./GanttPanel.jsx";
import { SplitTaskPanel } from "./SplitTaskPanel.jsx";

export default function SplitView({project,members,onUpdateProject}){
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
