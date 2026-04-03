import { useState, useMemo } from "react";
import { useTheme } from "../../../hooks/contexts.js";
import useBreakpoint from "../../../hooks/useBreakpoint.js";
import Avatar from "../../../components/primitives/Avatar.jsx";
import EmptyState from "../../../components/feedback/EmptyState.jsx";
import { COLORS_S } from "../../../domain/constants/taskConstants.js";
import { collectAll } from "../../../domain/utils/taskTree.js";

export default function ProjectDashboardView({project,members,onNavigateTasks,onAddTask,onGoToMembers,onGoToGantt}){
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
            <EmptyState th={th} type="tasks" title="No tasks yet" subtitle="Add tasks to start tracking" compact/>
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
