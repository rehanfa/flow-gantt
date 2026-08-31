import { useState, useEffect, useMemo, useRef } from "react";
import {
  useTheme,
  useToast,
} from "../../../hooks/contexts.js";
import useBreakpoint from "../../../hooks/useBreakpoint.js";
import Avatar from "../../../components/primitives/Avatar.jsx";
import EmptyState from "../../../components/feedback/EmptyState.jsx";
import { TYPE_META, COLORS_S } from "../../../domain/constants/taskConstants.js";
import { LEAVE_COLORS, LEAVE_TYPES, REGION_COLORS } from "../../../domain/constants/holidayConstants.js";
import { toISO } from "../../../domain/utils/dateUtils.js";
import { uid, collectAll } from "../../../domain/utils/taskTree.js";
import { mkIS } from "../viewStyles.js";
import { MemberModal } from "./MemberModal.jsx";
import { CollaboratorsPanel } from "./CollaboratorsPanel.jsx";
import {
  addLeaveForMember,
  removeLeaveForMember,
  removeMemberForProject,
  saveMemberForProject,
} from "../../../domain/services/memberService.js";
import { useProjectRole } from "../../auth/useProjectRole.js";
import { useCapabilities } from "../../auth/useCapabilities.js";
import { runAuthorized } from "../../auth/runAuthorized.js";
import { CAPABILITIES } from "../../../domain/policy/rbacPolicy.js";

export default function MembersView({project,members,setMembers,onUpdateProject,csvHandlers}){
  const [editMember,setEditMember]=useState(undefined);
  const th=useTheme();
  const showToast=useToast();
  const role=useProjectRole(project);
  const {can}=useCapabilities(project);
  const canManageMembers=can(CAPABILITIES.MEMBER_MANAGE);
  const canImportCsv=can(CAPABILITIES.CSV_IMPORT);
  const canExportCsv=can(CAPABILITIES.CSV_EXPORT);
  const {isMobile,isTablet}=useBreakpoint();
  const isSmall=isMobile||isTablet;
  const [sel,setSel]=useState(null);
  const [addingLeave,setAddingLeave]=useState(false);
  const [newLeave,setNewLeave]=useState({type:"Annual",startDate:toISO(new Date()),endDate:toISO(new Date()),note:""});
  const projectMembers=members.filter(m=>project.members.includes(m.id));
  const allItems=useMemo(()=>collectAll(project.tasks),[project.tasks]);
  const memberItems=sel?allItems.filter(x=>x.assigneeId===sel.id):[];

  // Reset leave form when selection changes
  useEffect(()=>{setAddingLeave(false);setNewLeave({type:"Annual",startDate:toISO(new Date()),endDate:toISO(new Date()),note:""});},[sel?.id]);

  const openMemberModal=(member)=>{ if(!canManageMembers)return; setEditMember(member??null); };
  const ROLE_C={Admin:"#7c3aed",Member:"#2563eb",Viewer:"#64748b"};
  const ROLE_BG={Admin:"#7c3aed18",Member:"#2563eb15",Viewer:"#64748b12"};
  const typeMeta=project.typeMeta||TYPE_META;

  const done=memberItems.filter(t=>t.status==="Done").length;
  const active=memberItems.filter(t=>t.status==="In Progress").length;
  const blocked=memberItems.filter(t=>t.status==="Blocked").length;
  const completion=memberItems.length?Math.round((done/memberItems.length)*100):0;

  // ── Member list panel ──
  const [memberCsvOpen,setMemberCsvOpen]=useState(false);
  const memberCsvRef=useRef(null);
  useEffect(()=>{
    if(!memberCsvOpen)return;
    const h=(e)=>{if(memberCsvRef.current&&!memberCsvRef.current.contains(e.target))setMemberCsvOpen(false);};
    document.addEventListener("mousedown",h);return()=>document.removeEventListener("mousedown",h);
  },[memberCsvOpen]);

  const MemberList=(
    <div style={{display:"flex",flexDirection:"column",height:"100%",overflow:"hidden",borderRadius:isSmall?"0":"0 0 0 14px",background:th.cardBg}}>
      {/* Header */}
      <div style={{padding:"14px 16px 12px",borderBottom:`1px solid ${th.border}`,display:"flex",alignItems:"center",flexShrink:0,gap:8}}>
        <div style={{flex:1}}>
          <div style={{fontSize:14,fontWeight:700,color:th.textPrimary,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>Team</div>
          <div style={{fontSize:11,color:th.textMuted,marginTop:1}}>{projectMembers.length} member{projectMembers.length!==1?"s":""}</div>
        </div>
        {csvHandlers&&(canImportCsv||canExportCsv)&&(
          <div ref={memberCsvRef} style={{position:"relative"}}>
            <button onClick={()=>setMemberCsvOpen(v=>!v)}
              title="Import / Export members"
              style={{display:"flex",alignItems:"center",gap:4,padding:"6px 10px",borderRadius:8,
                border:`1px solid ${memberCsvOpen?th.accent:th.border}`,
                background:memberCsvOpen?th.accent+"12":"none",
                color:memberCsvOpen?th.accent:th.textMuted,
                cursor:"pointer",fontSize:11,fontWeight:500,transition:"all .15s"}}>
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
              </svg>
              CSV
            </button>
            {memberCsvOpen&&(
              <div style={{position:"absolute",right:0,top:"calc(100% + 6px)",zIndex:9000,width:200,
                background:th.cardBg,border:`1px solid ${th.border}`,borderRadius:10,
                boxShadow:"0 8px 24px rgba(0,0,0,.15)",padding:"5px",animation:"fadeIn .12s ease"}}>
                <div style={{padding:"3px 10px 3px",fontSize:9,fontWeight:700,color:"#8b5cf6",textTransform:"uppercase",letterSpacing:.7}}>Members</div>
                {[
                  canImportCsv&&{label:"Import Members",isImport:true,onChange:csvHandlers.importMembers},
                  canExportCsv&&{label:"Export Members",onClick:csvHandlers.exportMembers},
                  canImportCsv&&{label:"Members Template",onClick:csvHandlers.templateMembers},
                ].filter(Boolean).map(item=>(
                  <label key={item.label}
                    style={{display:"flex",alignItems:"center",gap:8,padding:"7px 10px",
                      borderRadius:7,cursor:"pointer",fontSize:12,color:th.textPrimary,width:"100%"}}
                    className="row-hover"
                    onClick={item.isImport?undefined:()=>{item.onClick?.();setMemberCsvOpen(false);}}>
                    {item.isImport&&<input type="file" accept=".csv" style={{display:"none"}} onChange={e=>{item.onChange?.(e);setMemberCsvOpen(false);}}/>}
                    {item.label}
                  </label>
                ))}
              </div>
            )}
          </div>
        )}
        {canManageMembers&&(
          <button type="button" data-testid="member-add" onClick={()=>openMemberModal(null)}
            style={{display:"flex",alignItems:"center",gap:5,padding:"6px 12px",borderRadius:8,border:"none",
              background:th.accent,color:"#fff",cursor:"pointer",fontSize:12,fontWeight:600,
              boxShadow:`0 2px 6px ${th.accent}44`}}>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Add
          </button>
        )}
      </div>

      <CollaboratorsPanel
        project={project}
        members={members}
        onUpdateProject={onUpdateProject}
        role={role}
        canManage={canManageMembers}
      />

      {/* Member list */}
      <div style={{flex:1,overflowY:"auto",WebkitOverflowScrolling:"touch",padding:"8px"}}>
        {projectMembers.length===0?(
<EmptyState th={th} type="members" title="No members yet" subtitle="Add your first team member" action={canManageMembers?()=>openMemberModal(null):undefined} actionLabel="Add Member" compact/>
        ):projectMembers.map(m=>{
          const cnt=allItems.filter(x=>x.assigneeId===m.id).length;
          const doneC=allItems.filter(x=>x.assigneeId===m.id&&x.status==="Done").length;
          const pct=cnt?Math.round((doneC/cnt)*100):0;
          const isSel=sel?.id===m.id;
          return(
            <div key={m.id} onClick={()=>setSel(isSel?null:m)}
              style={{
                display:"flex",alignItems:"center",gap:10,
                padding:"10px 12px",borderRadius:10,marginBottom:4,cursor:"pointer",
                background:isSel?th.accent+"0f":th.night?"rgba(255,255,255,0.02)":"rgba(0,0,0,0.01)",
                border:`1px solid ${isSel?th.accent+"30":th.border+"66"}`,
                transition:"all .12s",
              }}
              className={isSel?"":"row-hover"}>
              <div style={{position:"relative",flexShrink:0}}>
                <Avatar name={m.avatar} color={m.color} size={38}/>
                {/* Online dot */}
                <div style={{position:"absolute",bottom:0,right:0,width:10,height:10,borderRadius:"50%",
                  background:"#22c55e",border:`2px solid ${th.cardBg}`}}/>
              </div>
              <div style={{flex:1,minWidth:0}}>
                <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:2}}>
                  <span style={{color:th.textPrimary,fontSize:13,fontWeight:600,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{m.name}</span>
                  <span style={{fontSize:9,fontWeight:700,padding:"1px 6px",borderRadius:10,
                    background:ROLE_BG[m.role]||"transparent",color:ROLE_C[m.role]||th.textMuted,
                    flexShrink:0,textTransform:"uppercase",letterSpacing:.4}}>{m.role}</span>
                </div>
                <div style={{fontSize:10,color:th.textMuted,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",marginBottom:4}}>{m.email}</div>
                {/* Region + loaded holidays + leaves */}
                <div style={{display:"flex",gap:4,flexWrap:"wrap",marginBottom:cnt>0?4:0}}>
                  {m.region&&m.region!=="None"&&(()=>{
                    const rc=REGION_COLORS[m.region]||"#64748b";
                    const projHolCount=(project.holidays?.dates||[]).filter(h=>h.region===m.region).length;
                    return(
                      <span style={{fontSize:9,fontWeight:600,padding:"1px 6px",borderRadius:8,
                        background:rc+"15",color:rc,border:`1px solid ${rc}20`,
                        display:"inline-flex",alignItems:"center",gap:3,whiteSpace:"nowrap"}}>
                        <span style={{width:5,height:5,borderRadius:"50%",background:rc,display:"inline-block",flexShrink:0}}/>
                        {m.region}{projHolCount>0?` · ${projHolCount}h`:""}
                      </span>
                    );
                  })()}
                  {(m.leaves||[]).length>0&&(
                    <span style={{fontSize:9,fontWeight:600,padding:"1px 6px",borderRadius:8,
                      background:LEAVE_COLORS.Annual+"15",color:LEAVE_COLORS.Annual,
                      whiteSpace:"nowrap"}}>
                      {(m.leaves||[]).length}L
                    </span>
                  )}
                </div>
                {cnt>0&&(
                  <div style={{display:"flex",alignItems:"center",gap:5}}>
                    <div style={{flex:1,height:2,borderRadius:1,background:th.night?"rgba(255,255,255,0.1)":th.border,overflow:"hidden"}}>
                      <div style={{width:`${pct}%`,height:"100%",borderRadius:1,background:isSel?th.accent:"#22c55e",transition:"width .3s"}}/>
                    </div>
                    <span style={{fontSize:9,color:th.textFaint,flexShrink:0,whiteSpace:"nowrap"}}>{doneC}/{cnt}</span>
                  </div>
                )}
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
          {/* Hero header */}
          <div style={{
            padding:"20px 24px 16px",flexShrink:0,
            background:th.cardBg,
            borderBottom:`1px solid ${th.border}`,
          }}>
            {isSmall&&(
              <button onClick={()=>setSel(null)} className="btn-ghost"
                style={{background:"none",border:"none",color:th.textMuted,cursor:"pointer",
                  fontSize:12,padding:0,marginBottom:12,display:"flex",alignItems:"center",gap:4}}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
                Back
              </button>
            )}
            <div style={{display:"flex",alignItems:"flex-start",gap:14}}>
              <div style={{position:"relative",flexShrink:0}}>
                <Avatar name={sel.avatar} color={sel.color} size={52}/>
                <div style={{position:"absolute",bottom:2,right:2,width:12,height:12,borderRadius:"50%",
                  background:"#22c55e",border:`2px solid ${th.cardBg}`}}/>
              </div>
              <div style={{flex:1,minWidth:0}}>
                <div style={{display:"flex",alignItems:"center",gap:8,flexWrap:"wrap",marginBottom:3}}>
                  <span style={{fontSize:17,fontWeight:700,color:th.textPrimary,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>{sel.name}</span>
                  <span style={{fontSize:10,fontWeight:700,padding:"2px 8px",borderRadius:20,
                    background:ROLE_BG[sel.role],color:ROLE_C[sel.role],
                    textTransform:"uppercase",letterSpacing:.5}}>{sel.role}</span>
                </div>
                <div style={{fontSize:12,color:th.textMuted,marginBottom:8}}>{sel.email}</div>
                {/* Region + holidays loaded into project + leaves */}
                <div style={{display:"flex",flexWrap:"wrap",gap:5,marginBottom:4}}>
                  {sel.region&&sel.region!=="None"?(()=>{
                    const rc=REGION_COLORS[sel.region]||"#64748b";
                    // Count holidays loaded into this project for this member's region
                    const projectHolCount=(project.holidays?.dates||[]).filter(h=>h.region===sel.region).length;
                    return(
                      <span style={{display:"inline-flex",alignItems:"center",gap:4,
                        fontSize:10,fontWeight:600,padding:"2px 8px",borderRadius:10,
                        background:rc+"15",color:rc,border:`1px solid ${rc}25`}}>
                        <span style={{width:6,height:6,borderRadius:"50%",background:rc,flexShrink:0,display:"inline-block"}}/>
                        {sel.region}
                        {projectHolCount>0&&(
                          <span style={{opacity:.8}}>· {projectHolCount} holiday{projectHolCount!==1?"s":""} in project</span>
                        )}
                        {projectHolCount===0&&(
                          <span style={{opacity:.6}}>· not loaded in project</span>
                        )}
                      </span>
                    );
                  })():(
                    <span style={{fontSize:10,color:th.textFaint,padding:"2px 8px",borderRadius:10,
                      background:th.night?"rgba(255,255,255,0.05)":th.border}}>
                      No region set
                    </span>
                  )}
                  {(sel.leaves||[]).length>0&&(
                    <span style={{display:"inline-flex",alignItems:"center",gap:4,
                      fontSize:10,fontWeight:600,padding:"2px 8px",borderRadius:10,
                      background:LEAVE_COLORS.Annual+"15",color:LEAVE_COLORS.Annual,
                      border:`1px solid ${LEAVE_COLORS.Annual}25`}}>
                      {(sel.leaves||[]).length} leave{(sel.leaves||[]).length!==1?"s":""}
                    </span>
                  )}
                </div>
                {canManageMembers&&(
                  <div style={{display:"flex",gap:6}}>
                    <button onClick={()=>openMemberModal(sel)}
                      style={{display:"flex",alignItems:"center",gap:5,padding:"5px 12px",borderRadius:7,
                        border:`1px solid ${th.border}`,background:"none",color:th.textMuted,
                        cursor:"pointer",fontSize:11,fontWeight:500}}
                      className="btn-ghost">
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                      Edit
                    </button>
                    <button onClick={()=>{
                      const next=runAuthorized(
                        ()=>removeMemberForProject({project,memberId:sel.id,role}),
                        (err)=>showToast(err.message||"You do not have permission for this action.","error")
                      );
                      if(!next)return;
                      onUpdateProject(next);
                      showToast(`${sel.name} removed from team`,"delete");
                      setSel(null);
                    }}
                      style={{display:"flex",alignItems:"center",gap:5,padding:"5px 12px",borderRadius:7,
                        border:"1px solid #fecaca",background:"none",color:"#ef4444",
                        cursor:"pointer",fontSize:11,fontWeight:500}}>
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="23" y1="11" x2="17" y2="11"/></svg>
                      Remove
                    </button>
                  </div>
                )}
              </div>
              {/* Completion ring */}
              {!isSmall&&memberItems.length>0&&(
                <div style={{flexShrink:0,display:"flex",flexDirection:"column",alignItems:"center",gap:4}}>
                  <svg width={52} height={52}>
                    <circle cx={26} cy={26} r={22} fill="none" stroke={th.border} strokeWidth={4}/>
                    <circle cx={26} cy={26} r={22} fill="none" stroke="#22c55e" strokeWidth={4}
                      strokeDasharray={`${(completion/100)*138.2} 138.2`}
                      strokeDashoffset={34.6} strokeLinecap="round"
                      style={{transition:"stroke-dasharray .4s"}}/>
                    <text x={26} y={30} textAnchor="middle" fontSize={11} fontWeight="700" fill={th.textPrimary}>{completion}%</text>
                  </svg>
                  <span style={{fontSize:9,color:th.textMuted}}>Complete</span>
                </div>
              )}
            </div>
          </div>

          {/* Stats row */}
          <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:0,borderBottom:`1px solid ${th.border}`,flexShrink:0,background:th.cardBg}}>
            {[
              {label:"Total",value:memberItems.length,color:th.accent,icon:"📋"},
              {label:"Done",value:done,color:"#22c55e",icon:"✅"},
              {label:"Active",value:active,color:"#3b82f6",icon:"⚡"},
              {label:"Blocked",value:blocked,color:"#ef4444",icon:"🚫"},
            ].map(({label,value,color})=>(
              <div key={label} style={{padding:"12px 16px",borderRight:`1px solid ${th.border}`,textAlign:"center"}}>
                <div style={{fontSize:20,fontWeight:800,color,fontFamily:"'Plus Jakarta Sans',sans-serif",lineHeight:1}}>{value}</div>
                <div style={{fontSize:10,color:th.textMuted,marginTop:3,fontWeight:500}}>{label}</div>
              </div>
            ))}
          </div>

          {/* Assigned items */}
          <div style={{flex:1,overflowY:"auto",WebkitOverflowScrolling:"touch"}}>
            <div style={{padding:"10px 16px 6px",display:"flex",alignItems:"center",gap:6}}>
              <span style={{fontSize:11,fontWeight:700,color:th.textMuted,textTransform:"uppercase",letterSpacing:.8}}>Assigned Tasks</span>
              <span style={{fontSize:10,color:th.textFaint,background:th.night?"rgba(255,255,255,0.06)":th.border,
                padding:"1px 7px",borderRadius:10,fontWeight:600}}>{memberItems.length}</span>
            </div>
            {memberItems.length===0?(
<EmptyState th={th} type="assigned" title="No tasks assigned" subtitle="This member has no tasks yet" compact/>
            ):memberItems.map((t,i)=>{
              const meta=(typeMeta||TYPE_META)[t.type]||(typeMeta||TYPE_META).Task||TYPE_META.Task;
              const sc=COLORS_S[t.status]||"#9ca3af";
              const prioColor={"Urgent":"#ef4444","High":"#f97316","Normal":"#3b82f6","Low":"#9ca3af"}[t.priority]||"#9ca3af";
              return(
                <div key={t.id+i} className="row-hover"
                  style={{display:"flex",alignItems:"center",gap:10,
                    padding:"9px 16px",
                    borderBottom:`1px solid ${th.night?"rgba(255,255,255,0.04)":"rgba(0,0,0,0.04)"}`,
                    background:"transparent",cursor:"default"}}>
                  <div style={{width:3,height:32,borderRadius:2,background:meta.color,flexShrink:0}}/>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{display:"flex",alignItems:"center",gap:5,marginBottom:3}}>
                      <span style={{fontSize:10,flexShrink:0}}>{meta.icon}</span>
                      <span style={{fontSize:13,fontWeight:500,color:th.textPrimary,
                        overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",
                        textDecoration:t.status==="Done"?"line-through":"none"}}>{t.name}</span>
                    </div>
                    <div style={{display:"flex",alignItems:"center",gap:6}}>
                      <span style={{fontSize:9,fontWeight:600,padding:"1px 6px",borderRadius:10,
                        background:sc+"18",color:sc}}>{t.status}</span>
                      <span style={{fontSize:9,fontWeight:600,padding:"1px 6px",borderRadius:10,
                        background:prioColor+"18",color:prioColor}}>{t.priority}</span>
                    </div>
                  </div>
                  <div style={{flexShrink:0,minWidth:50}}>
                    <div style={{display:"flex",alignItems:"center",gap:4,marginBottom:2,justifyContent:"flex-end"}}>
                      <span style={{fontSize:9,color:th.textFaint,fontWeight:600}}>{t.progress||0}%</span>
                    </div>
                    <div style={{width:50,height:3,borderRadius:2,background:th.night?"rgba(255,255,255,0.1)":th.border,overflow:"hidden"}}>
                      <div style={{width:`${t.progress||0}%`,height:"100%",borderRadius:2,background:meta.color,transition:"width .3s"}}/>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* ── Leave management ── */}
          <div style={{borderTop:`1px solid ${th.border}`,flexShrink:0}}>
            <div style={{padding:"10px 16px 6px",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
              <div style={{display:"flex",alignItems:"center",gap:6}}>
                <span style={{fontSize:11,fontWeight:700,color:th.textMuted,textTransform:"uppercase",letterSpacing:.8}}>Leaves</span>
                {(sel.leaves||[]).length>0&&(
                  <span style={{fontSize:10,color:th.textFaint,background:th.night?"rgba(255,255,255,0.06)":th.border,
                    padding:"1px 7px",borderRadius:10,fontWeight:600}}>{(sel.leaves||[]).length}</span>
                )}
              </div>
              {canManageMembers&&(
                <button onClick={()=>setAddingLeave(true)}
                  style={{display:"flex",alignItems:"center",gap:4,padding:"4px 10px",borderRadius:7,
                    border:`1px solid ${th.accent}`,background:th.accent+"12",color:th.accent,
                    cursor:"pointer",fontSize:11,fontWeight:600}}>
                  + Add Leave
                </button>
              )}
            </div>

            {canManageMembers&&addingLeave&&(
              <div style={{margin:"0 12px 10px",padding:"12px",borderRadius:10,
                border:`1px solid ${th.border}`,background:th.night?"rgba(255,255,255,0.03)":th.panelBg}}>
                <div style={{display:"flex",flexDirection:"column",gap:8}}>
                  <div style={{display:"flex",gap:8}}>
                    <select value={newLeave.type} onChange={e=>setNewLeave(v=>({...v,type:e.target.value}))}
                      style={{...mkIS(th),flex:1,height:32,fontSize:12}}>
                      {LEAVE_TYPES.map(t=><option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div style={{display:"flex",gap:6,alignItems:"center"}}>
                    <input type="date" value={newLeave.startDate} onChange={e=>setNewLeave(v=>({...v,startDate:e.target.value}))}
                      style={{...mkIS(th),flex:1,height:32,fontSize:12}}/>
                    <span style={{color:th.textFaint,fontSize:11}}>to</span>
                    <input type="date" value={newLeave.endDate} onChange={e=>setNewLeave(v=>({...v,endDate:e.target.value}))}
                      style={{...mkIS(th),flex:1,height:32,fontSize:12}}/>
                  </div>
                  <input placeholder="Note (optional)" value={newLeave.note}
                    onChange={e=>setNewLeave(v=>({...v,note:e.target.value}))}
                    style={{...mkIS(th),height:30,fontSize:12}}/>
                  <div style={{display:"flex",gap:6,justifyContent:"flex-end"}}>
                    <button onClick={()=>setAddingLeave(false)}
                      style={{padding:"4px 12px",borderRadius:7,border:`1px solid ${th.border}`,
                        background:"none",color:th.textMuted,cursor:"pointer",fontSize:11}}>Cancel</button>
                    <button onClick={()=>{
                      if(!newLeave.startDate||!newLeave.endDate)return;
                      const leave={id:"lv"+uid(),type:newLeave.type,startDate:newLeave.startDate,endDate:newLeave.endDate,note:newLeave.note};
                      const next=runAuthorized(
                        ()=>addLeaveForMember({members,member:sel,leave,role}),
                        (err)=>showToast(err.message||"You do not have permission for this action.","error")
                      );
                      if(!next)return;
                      setMembers(next.members);
                      setSel(next.member);
                      setAddingLeave(false);
                      setNewLeave({type:"Annual",startDate:toISO(new Date()),endDate:toISO(new Date()),note:""});
                    }}
                      style={{padding:"4px 12px",borderRadius:7,border:"none",
                        background:th.accent,color:"#fff",cursor:"pointer",fontSize:11,fontWeight:600}}>Save</button>
                  </div>
                </div>
              </div>
            )}

            {(sel.leaves||[]).length===0&&!addingLeave&&(
              <div style={{padding:"8px 16px 12px",fontSize:12,color:th.textFaint}}>No leaves recorded.</div>
            )}
            <div style={{maxHeight:180,overflowY:"auto"}}>
              {(sel.leaves||[]).map((lv,li)=>{
                const lc=LEAVE_COLORS[lv.type]||th.accent;
                return(
                  <div key={lv.id||li} style={{display:"flex",alignItems:"center",gap:8,
                    padding:"7px 16px",borderTop:`1px solid ${th.border}22`}}>
                    <div style={{width:8,height:8,borderRadius:2,background:lc,flexShrink:0}}/>
                    <div style={{flex:1,minWidth:0}}>
                      <div style={{fontSize:11,fontWeight:600,color:th.textPrimary}}>{lv.type}</div>
                      <div style={{fontSize:10,color:th.textFaint}}>{lv.startDate} → {lv.endDate}{lv.note?` · ${lv.note}`:""}</div>
                    </div>
                    {canManageMembers&&(
                      <button onClick={()=>{
                        const next=runAuthorized(
                          ()=>removeLeaveForMember({members,member:sel,leaveIndex:li,role}),
                          (err)=>showToast(err.message||"You do not have permission for this action.","error")
                        );
                        if(!next)return;
                        setMembers(next.members);
                        setSel(next.member);
                      }}
                        style={{background:"none",border:"none",color:th.textFaint,cursor:"pointer",
                          fontSize:12,padding:"2px 4px",borderRadius:4,flexShrink:0}}
                        className="btn-ghost">✕</button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </>
      ):(
<EmptyState th={th} type="members" title="Select a member" subtitle="Click any team member to view their assigned tasks and progress"/>
      )}
    </div>
  );

  return(
    <div style={{display:"flex",height:"100%",overflow:"hidden"}}>
      {isSmall?(
        <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden"}}>
          {sel ? MemberDetail : MemberList}
        </div>
      ):(
        <>
          <div style={{width:280,borderRight:`1px solid ${th.border}`,flexShrink:0,display:"flex",flexDirection:"column",overflow:"hidden",borderRadius:"0 0 0 14px"}}>
            {MemberList}
          </div>
          {MemberDetail}
        </>
      )}
      {editMember!==undefined&&(
        <MemberModal
          member={editMember}
          project={project}
          onSave={(form)=>{
            const next=runAuthorized(
              ()=>saveMemberForProject({project,members,member:form,role}),
              (err)=>showToast(err.message||"You do not have permission for this action.","error")
            );
            if(!next)return;
            setMembers(next.members);
            if(!next.exists) onUpdateProject(next.project);
            showToast(`${form.name} ${next.exists?"updated":"added to team"}`,"success");
            setEditMember(undefined);
          }}
          onClose={()=>setEditMember(undefined)}
        />
      )}
    </div>
  );
}
