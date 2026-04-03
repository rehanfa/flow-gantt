import { useState, useEffect, useRef } from "react";

export function FilterPill({label,value,opts,onChange,colorMap,th}){
  const [open,setOpen]=useState(false);
  const ref=useRef(null);
  const active=value!=="All";
  const selectedLabel=active?(opts.find(o=>(o.v||o)===value)?.l||value):null;
  const activeColor=colorMap?colorMap[value]:null;

  useEffect(()=>{
    if(!open)return;
    const h=(e)=>{if(ref.current&&!ref.current.contains(e.target))setOpen(false);};
    document.addEventListener("mousedown",h);return()=>document.removeEventListener("mousedown",h);
  },[open]);

  return(
    <div ref={ref} style={{position:"relative",flexShrink:0}}>
      <button onClick={()=>setOpen(v=>!v)}
        style={{height:28,padding:"0 10px",borderRadius:20,
          border:`1px solid ${active?(activeColor||th.accent):th.border}`,
          background:active?(activeColor||th.accent)+"18":th.inputBg,
          color:active?(activeColor||th.accent):th.textMuted,
          cursor:"pointer",fontSize:11,fontWeight:active?600:400,
          display:"flex",alignItems:"center",gap:5,
          transition:"all .15s",whiteSpace:"nowrap"}}>
        {label}{active&&<>: <span style={{fontWeight:700}}>{selectedLabel}</span></>}
        {active
          ?<span onClick={e=>{e.stopPropagation();onChange("All");setOpen(false);}}
              style={{marginLeft:2,opacity:.7,fontSize:12,lineHeight:1,fontWeight:700}}>×</span>
          :<svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{opacity:.5}}><polyline points="6 9 12 15 18 9"/></svg>
        }
      </button>
      {open&&(
        <div style={{
          position:"absolute",top:"calc(100% + 5px)",left:0,
          zIndex:1000,minWidth:160,
          background:th.cardBg,
          border:`1px solid ${th.border}`,
          borderRadius:10,
          boxShadow:"0 4px 20px rgba(0,0,0,.1)",
          padding:4,
          animation:"fadeIn .1s ease",
        }}>
          <button onClick={()=>{onChange("All");setOpen(false);}}
            style={{width:"100%",padding:"6px 10px",border:"none",
              background:value==="All"?th.accent+"15":"none",
              color:value==="All"?th.accent:th.textMuted,
              cursor:"pointer",fontSize:12,textAlign:"left",borderRadius:7,
              fontWeight:value==="All"?600:400}}>
            All {label}s
          </button>
          {opts.map(o=>{
            const v=o.v||o; const l=o.l||o;
            const oc=colorMap?colorMap[v]:null;
            const sel=value===v;
            return(
              <button key={v} onClick={()=>{onChange(v);setOpen(false);}}
                style={{width:"100%",padding:"6px 10px",border:"none",
                  background:sel?(oc||th.accent)+"15":"none",
                  color:sel?(oc||th.accent):th.textPrimary,
                  cursor:"pointer",fontSize:12,textAlign:"left",borderRadius:7,
                  fontWeight:sel?600:400,
                  display:"flex",alignItems:"center",gap:7}}>
                {oc&&<span style={{width:7,height:7,borderRadius:"50%",background:oc,flexShrink:0,display:"inline-block"}}/>}
                {l}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
