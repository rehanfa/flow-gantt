import { useState, useEffect, useRef, useCallback } from "react";
import { GanttPanel } from "./GanttPanel.jsx";

export default function GanttView({project,members,onUpdateProject}){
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
