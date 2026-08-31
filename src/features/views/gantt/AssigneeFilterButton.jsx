import { useState, useEffect, useRef } from "react";
import Avatar from "../../../components/primitives/Avatar.jsx";

export function AssigneeFilterButton({members,filterAssignee,setFilterAssignee,th,compactLabel=false}){
  const [open,setOpen]=useState(false);
  const ref=useRef(null);
  useEffect(()=>{
    if(!open)return;
    const onClick=(e)=>{if(ref.current&&!ref.current.contains(e.target))setOpen(false);};
    document.addEventListener("click",onClick);return()=>document.removeEventListener("click",onClick);
  },[open]);
  const active=filterAssignee!=="All";
  const selected=active?members.find(m=>m.id===filterAssignee):null;
  const btnTitle=selected?`Assignee: ${selected.name}`:"Filter by assignee";
  return(
    <div ref={ref} style={{position:"relative"}}>
      <button type="button" aria-label={btnTitle} aria-expanded={open} onClick={e=>{e.stopPropagation();setOpen(v=>!v);}} title={btnTitle}
        style={{
          padding:compactLabel?"4px 8px":"4px 10px",borderRadius:6,border:`1px solid ${active?th.accent:th.border}`,
          background:active?th.accent+"18":"none",color:active?th.accent:th.textMuted,
          cursor:"pointer",fontSize:11,fontWeight:500,display:"flex",alignItems:"center",gap:compactLabel?4:5,height:28,
          transition:"all .15s",maxWidth:compactLabel?132:undefined,minWidth:0,
        }}>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{flexShrink:0}}>
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
          <path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
        </svg>
        {selected?(
          <span style={{
            overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",
            minWidth:0,maxWidth:compactLabel?88:280,
          }}>{selected.name}</span>
        ):(
          <span>{compactLabel?"Who":"Assignee"}</span>
        )}
        {active&&<span onClick={e=>{e.stopPropagation();setFilterAssignee("All");}} style={{marginLeft:2,opacity:.7,fontSize:12,lineHeight:1,flexShrink:0}}>×</span>}
      </button>
      {open&&(
        <div style={{
          position:"absolute",top:"calc(100% + 6px)",left:0,
          zIndex:500,minWidth:180,
          background:th.cardBg,
          border:`1px solid ${th.border}`,
          borderRadius:10,
          boxShadow:"0 4px 20px rgba(0,0,0,.12)",
          padding:"4px",
          animation:"fadeIn .1s ease",
        }}>
          <button onClick={()=>{setFilterAssignee("All");setOpen(false);}}
            style={{width:"100%",padding:"7px 10px",border:"none",
              background:filterAssignee==="All"?th.accent+"15":"none",
              color:filterAssignee==="All"?th.accent:th.textPrimary,
              cursor:"pointer",fontSize:12,textAlign:"left",borderRadius:7,
              fontWeight:filterAssignee==="All"?600:400,
              display:"flex",alignItems:"center",gap:8}}>
            <span style={{width:22,height:22,borderRadius:"50%",background:th.border,display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,flexShrink:0}}>All</span>
            All Assignees
          </button>
          {members.map(m=>(
            <button key={m.id} onClick={()=>{setFilterAssignee(m.id);setOpen(false);}}
              style={{width:"100%",padding:"7px 10px",border:"none",
                background:filterAssignee===m.id?th.accent+"15":"none",
                color:filterAssignee===m.id?th.accent:th.textPrimary,
                cursor:"pointer",fontSize:12,textAlign:"left",borderRadius:7,
                fontWeight:filterAssignee===m.id?600:400,
                display:"flex",alignItems:"center",gap:8}}>
              <Avatar name={m.avatar} color={m.color} size={22}/>
              {m.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
