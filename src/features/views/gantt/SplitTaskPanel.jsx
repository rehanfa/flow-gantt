import { useMemo, useState } from "react";
import { useTheme } from "../../../hooks/contexts.js";
import Avatar from "../../../components/primitives/Avatar.jsx";
import EmptyState from "../../../components/feedback/EmptyState.jsx";
import { TYPE_META, COLORS_S, ROW_H, HEADER_H } from "../../../domain/constants/taskConstants.js";
import { mkIS } from "../viewStyles.js";
import {
  TV,
  splitRowPaddingLeft,
  statusShortLabel,
  priorityShortLabel,
  listRowBorderAlpha,
  taskCountPillStyle,
} from "../shared/taskViewTokens.js";

export function SplitTaskPanel({project,members,collapsed,setCollapsed,grpCollapsed,setGrpCollapsed,setModal,filterAssignee="All",search="",onSearchChange,taskPanelScrollRef,onScrollSync}){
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

  const rowH=(row)=>(row.type==="group"?32:ROW_H);
  const totalH=flatRows.reduce((s,r)=>s+rowH(r),0);
  const toggleCollapse=(id)=>setCollapsed(prev=>{const n=new Set(prev);n.has(id)?n.delete(id):n.add(id);return n;});
  const [hoverTaskId,setHoverTaskId]=useState(null);

  return(
    <div style={{display:"flex",flexDirection:"column",height:"100%",overflow:"hidden"}}>
      <div style={{padding:"8px 14px",borderBottom:`1px solid ${th.border}`,display:"flex",alignItems:"center",gap:8,flexShrink:0,background:th.cardBg,position:"relative",zIndex:20,flexWrap:"wrap",minWidth:0}}>
        <div style={{position:"relative",flex:"1 1 120px",minWidth:120,maxWidth:TV.toolbarSearchMax}}>
          <span style={{position:"absolute",left:9,top:"50%",transform:"translateY(-50%)",color:th.textFaint,pointerEvents:"none",display:"flex"}}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          </span>
          <input value={search} onChange={e=>onSearchChange?.(e.target.value)} placeholder="Search tasks…" aria-label="Search tasks"
            style={{...tIS,paddingLeft:28,height:TV.toolbarControlH,fontSize:12,width:"100%",borderRadius:20,boxSizing:"border-box"}}/>
          {search&&<button type="button" aria-label="Clear search" onClick={()=>onSearchChange?.("")} style={{position:"absolute",right:8,top:"50%",transform:"translateY(-50%)",background:"none",border:"none",color:th.textMuted,cursor:"pointer",fontSize:13,lineHeight:1,padding:0}}>×</button>}
        </div>
      </div>

      <div style={{display:"flex",alignItems:"center",padding:`0 8px 0 ${TV.splitIndentBase}px`,height:HEADER_H,
        borderBottom:`1px solid ${th.border}`,
        background:th.night?"rgba(255,255,255,0.02)":th.panelBg||"rgba(0,0,0,0.02)",
        flexShrink:0,gap:6}}>
        <span style={{flex:1,minWidth:0,color:th.textFaint,fontSize:10,fontWeight:700,textTransform:"uppercase",letterSpacing:.75}}>Name</span>
        <span style={{width:26,color:th.textFaint,fontSize:8,fontWeight:700,textTransform:"uppercase",letterSpacing:.45,textAlign:"center"}} title="Status">Sta</span>
        <span style={{width:26,color:th.textFaint,fontSize:8,fontWeight:700,textTransform:"uppercase",letterSpacing:.45,textAlign:"center"}} title="Priority">Pri</span>
        <span style={{width:22,color:th.textFaint,fontSize:8,fontWeight:700,textTransform:"uppercase",letterSpacing:.45,textAlign:"center"}} title="Assignee">Who</span>
        <span style={{width:18,flexShrink:0}}/>
      </div>

      <div ref={taskPanelScrollRef} style={{flex:1,overflowY:"auto",background:th.cardBg,position:"relative"}}
        onScroll={e=>onScrollSync?.(e.currentTarget.scrollTop)}>
        {flatRows.length===0?(
<EmptyState th={th} type="tasks" title="No tasks yet" subtitle="Add your first task" action={()=>setModal({mode:"new"})} actionLabel="+ New Task" compact/>
        ):(
        <div style={{height:totalH}}>
          {flatRows.map((row)=>{
            const rh=rowH(row);
            if(row.type==="group"){
              const gCount=(grouped[row.key]||[]).length;
              return(
                <div key={row.key}
                  style={{height:rh,display:"flex",alignItems:"center",padding:`${TV.groupHeaderPaddingY - 2}px ${TV.groupHeaderPaddingX - 6}px`,gap:8,
                    background:th.night?"rgba(255,255,255,0.03)":"rgba(0,0,0,0.025)",
                    borderBottom:`1px solid ${th.border}${listRowBorderAlpha(0)}`,cursor:"pointer",userSelect:"none"}}
                  onClick={()=>setGrpCollapsed(c=>({...c,[row.key]:!c[row.key]}))}>
                  <span style={{color:th.textFaint,fontSize:9,transition:"transform .15s",display:"inline-block",
                    transform:grpCollapsed[row.key]?"rotate(-90deg)":"rotate(0deg)"}}>▼</span>
                  <span style={{color:th.textMuted,fontSize:11,fontWeight:700,textTransform:"uppercase",letterSpacing:.8,
                    overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",flex:1,minWidth:0}}>{row.label}</span>
                  <span style={taskCountPillStyle(th,{subtle:true})}>{gCount}</span>
                  <div style={{flex:1,height:1,background:th.night?"rgba(255,255,255,0.07)":th.border,marginLeft:2,minWidth:8}}/>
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
              <div key={t.id} className="row-hover task-list-row"
                role="button"
                tabIndex={0}
                style={{height:rh,display:"flex",alignItems:"center",
                  paddingLeft:splitRowPaddingLeft(depth),paddingRight:8,gap:4,
                  borderBottom:`1px solid ${th.border}${listRowBorderAlpha(depth)}`,
                  background:depth>0?(th.night?"rgba(255,255,255,0.02)":"rgba(0,0,0,0.015)"):"transparent",
                  cursor:"pointer"}}
                onClick={()=>setModal({mode:"edit",task:t})}
                onKeyDown={e=>{
                  if(e.target!==e.currentTarget)return;
                  if(e.key==="Enter"||e.key===" "){e.preventDefault();setModal({mode:"edit",task:t});}
                }}
                onMouseEnter={()=>setHoverTaskId(t.id)}
                onMouseLeave={()=>setHoverTaskId(null)}>
                {/* Expand toggle */}
                <span style={{width:TV.chevronMinWidth,flexShrink:0,cursor:hasKids?"pointer":"default",
                  color:th.textFaint,fontSize:TV.denseChevronFontSize,userSelect:"none",
                  transition:"transform .15s",display:"inline-flex",alignItems:"center",justifyContent:"center",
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
                    textDecoration:isDone?"line-through":"none",
                    opacity:isDone?0.9:1}}>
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
                {/* Status — dot + short label (matches Tasks tab semantics) */}
                <div style={{width:26,flexShrink:0,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:1}} title={t.status}>
                  <div style={{width:6,height:6,borderRadius:"50%",background:COLORS_S[t.status]||"#9ca3af"}}/>
                  <span style={{fontSize:7,fontWeight:600,color:th.textFaint,lineHeight:1,maxWidth:24,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>
                    {statusShortLabel(t.status)}
                  </span>
                </div>
                {/* Priority — dot + letter */}
                <div style={{width:26,flexShrink:0,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:1}} title={t.priority}>
                  <div style={{width:6,height:6,borderRadius:"50%",background:prioColor}}/>
                  <span style={{fontSize:7,fontWeight:700,color:prioColor,lineHeight:1}}>{priorityShortLabel(t.priority)}</span>
                </div>
                {/* Avatar */}
                {m
                  ?<Avatar name={m.avatar} color={m.color} size={16}/>
                  :<span style={{width:16,height:16,borderRadius:"50%",border:`1px dashed ${th.textFaint}`,flexShrink:0,display:"inline-block"}}/>}
                {/* Add child */}
                <button type="button" title="Add child" aria-label="Add child task" onClick={e=>{e.stopPropagation();setModal({mode:"newChild",parentId:t.id,parentType:t.type});}}
                  className="btn-ghost" style={{background:"none",border:"none",color:th.textFaint,cursor:"pointer",
                    fontSize:12,padding:"1px 3px",borderRadius:3,lineHeight:1,flexShrink:0,
                    display:"flex",alignItems:"center",justifyContent:"center",width:16,
                    opacity:hoverTaskId===t.id?1:0,pointerEvents:hoverTaskId===t.id?"auto":"none",
                    transition:"opacity .14s ease"}}>+</button>
              </div>
            );
          })}
        </div>
        )}
      </div>
    </div>
  );
}
