import { useState, useEffect, useMemo } from "react";
import { useTheme } from "../../../hooks/contexts.js";
import useBreakpoint from "../../../hooks/useBreakpoint.js";
import Modal from "../../../components/overlay/Modal.jsx";
import ModalHeader from "../../../components/overlay/ModalHeader.jsx";
import Field from "../../../components/form/Field.jsx";
import { PROJECT_COLORS } from "../../../domain/constants/taskConstants.js";
import { REGION_COLORS } from "../../../domain/constants/holidayConstants.js";
import { uid } from "../../../domain/utils/taskTree.js";
import { mkIS, mkSS } from "../viewStyles.js";

export function MemberModal({member,onSave,onClose,project}){
  const th=useTheme();
  const {isMobile}=useBreakpoint();
  const tIS=mkIS(th);
  const [form,setForm]=useState(member||{id:"m"+uid(),name:"",email:"",role:"Member",avatar:"",color:PROJECT_COLORS[Math.floor(Math.random()*PROJECT_COLORS.length)],region:"None",leaves:[]});
  const s=(k,v)=>setForm(f=>({...f,[k]:v}));
  useEffect(()=>{if(!member&&form.name)s("avatar",form.name.split(" ").map(w=>w[0]).join("").slice(0,2).toUpperCase());},[form.name]);

  // Build region list: base presets + any custom regions saved in project holidays, always "None" last
  const availableRegions=useMemo(()=>{
    const base=["UAE","India","Pakistan"];
    const projectRegions=(project?.holidays?.regions||[]).filter(r=>!base.includes(r)&&r!=="Custom");
    return [...base,...projectRegions,"None"];
  },[project?.holidays?.regions]);
  const footer=(
    <div style={{display:"flex",gap:10,justifyContent:"flex-end",padding:"16px 28px 24px",borderTop:`1px solid ${th.border}`,flexShrink:0,background:th.modalBg}}>
      <button onClick={onClose} style={{padding:"10px 20px",borderRadius:8,border:`1px solid ${th.border}`,background:"none",color:th.textSub,cursor:"pointer",fontSize:13,fontWeight:500}}>Cancel</button>
      <button type="button" disabled={!form.name.trim()||!form.email.trim()} onClick={()=>{if(form.name.trim()&&form.email.trim()){onSave(form);onClose();}}}
        style={{padding:"10px 24px",borderRadius:8,border:"none",background:th.accent,color:"#fff",cursor:"pointer",fontSize:13,fontWeight:600}}>
        {member?"Save":"Add Member"}
      </button>
    </div>
  );
  return(
    <Modal th={th} isMobile={isMobile} onClose={onClose} width={440} footer={footer}>
      <ModalHeader th={th} title={member?"Edit Member":"Add Member"} onClose={onClose}/>
      <div style={{display:"flex",flexDirection:"column",gap:16,paddingBottom:8}}>
        <Field th={th} label="Full Name" required><input style={tIS} value={form.name} onChange={e=>s("name",e.target.value)} placeholder="Jane Doe" autoFocus/></Field>
        <Field th={th} label="Email" required><input style={tIS} type="email" value={form.email} onChange={e=>s("email",e.target.value)} placeholder="jane@company.com"/></Field>
        <Field th={th} label="Role">
          <div style={{position:"relative"}}>
            <select style={mkSS(th)} value={form.role} onChange={e=>s("role",e.target.value)}>
              {["Admin","Member","Viewer"].map(r=><option key={r}>{r}</option>)}
            </select>
            <span style={{position:"absolute",right:12,top:"50%",transform:"translateY(-50%)",pointerEvents:"none",color:th.textMuted,fontSize:12}}>▾</span>
          </div>
        </Field>
        <Field th={th} label="Region / Holidays">
          <div style={{position:"relative"}}>
            <select style={mkSS(th)} value={form.region||"None"} onChange={e=>s("region",e.target.value)}>
              {availableRegions.map(r=><option key={r} value={r}>{r==="None"?"No Region":r}</option>)}
            </select>
            <span style={{position:"absolute",right:12,top:"50%",transform:"translateY(-50%)",pointerEvents:"none",color:th.textMuted,fontSize:12}}>▾</span>
          </div>
          {form.region&&form.region!=="None"&&(()=>{
            const rc=REGION_COLORS[form.region]||"#64748b";
            const projCount=(project?.holidays?.dates||[]).filter(h=>h.region===form.region).length;
            return(
              <div style={{fontSize:11,color:th.textMuted,marginTop:6,display:"flex",alignItems:"center",gap:6}}>
                <span style={{width:8,height:8,borderRadius:"50%",background:rc,flexShrink:0,display:"inline-block"}}/>
                {projCount>0
                  ?<span>{projCount} holiday{projCount!==1?"s":""} loaded in project for {form.region}</span>
                  :<span style={{color:th.textFaint}}>No holidays loaded for {form.region} — add in the Holidays tab</span>
                }
              </div>
            );
          })()}
        </Field>
        <Field th={th} label="Color">
          <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
            {PROJECT_COLORS.map(c=><button key={c} onClick={()=>s("color",c)} style={{width:28,height:28,borderRadius:"50%",background:c,border:`3px solid ${form.color===c?"#fff":"transparent"}`,outline:form.color===c?`2px solid ${c}`:"none",cursor:"pointer"}}/>)}
          </div>
        </Field>
      </div>
    </Modal>
  );
}
