import { useMemo } from "react";
import { useTheme } from "../../../hooks/contexts.js";
import useBreakpoint from "../../../hooks/useBreakpoint.js";
import EmptyState from "../../../components/feedback/EmptyState.jsx";
import { COLORS_S } from "../../../domain/constants/taskConstants.js";
import { collectAll } from "../../../domain/utils/taskTree.js";
import { ProjectCard } from "./ProjectCard.jsx";
import { CAPABILITIES } from "../../../domain/policy/rbacPolicy.js";
import { useCapabilities } from "../../auth/useCapabilities.js";
import { guardedProps } from "../../auth/capabilityUi.js";

export default function DashboardView({projects,members,onSelectProject,onAddProject,onViewAllProjects}){
  const th=useTheme();
  const {can}=useCapabilities(null);
  const createGuard=guardedProps({allowed:can(CAPABILITIES.PROJECT_CREATE),mode:"disable",actionLabel:"create projects"});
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
<EmptyState th={th} type="tasks" title="No tasks yet" subtitle="Tasks will appear here once created" compact/>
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

                <button
                  type="button"
                  title={createGuard.title}
                  disabled={createGuard.disabled}
                  onClick={()=>{if(!createGuard.disabled)onAddProject();}}
                  style={{padding:"7px 16px",borderRadius:8,border:"none",
                    background:createGuard.disabled?(th.borderSub||th.border):th.accent,color:"#fff",
                    cursor:createGuard.disabled?"not-allowed":"pointer",fontSize:12,fontWeight:600,
                    opacity:createGuard.disabled?0.55:1}}>+ New Project</button>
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
                <EmptyState th={th} type="gantt" title="No tasks yet" subtitle="Add tasks to see them on the timeline" compact/>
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
