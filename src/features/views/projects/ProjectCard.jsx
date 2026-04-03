import { useMemo } from "react";
import { useTheme } from "../../../hooks/contexts.js";
import Avatar from "../../../components/primitives/Avatar.jsx";
import { collectAll } from "../../../domain/utils/taskTree.js";

export function ProjectCard({project,members,onClick}){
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
