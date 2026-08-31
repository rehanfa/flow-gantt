import { useState, useEffect, useRef } from "react";
import { useTheme } from "../../../hooks/contexts.js";
import EmptyState from "../../../components/feedback/EmptyState.jsx";
import { mkIS } from "../viewStyles.js";
import { ProjectCard } from "./ProjectCard.jsx";
import { CAPABILITIES } from "../../../domain/policy/rbacPolicy.js";
import { useCapabilities } from "../../auth/useCapabilities.js";
import { guardedProps } from "../../auth/capabilityUi.js";

export default function ProjectsListView({projects,members,onSelectProject,onAddProject}){
  const th=useTheme();
  const {can}=useCapabilities(null);
  const createGuard=guardedProps({allowed:can(CAPABILITIES.PROJECT_CREATE),mode:"disable",actionLabel:"create projects"});
  const [search,setSearch]=useState("");
  const [page,setPage]=useState(1);
  const containerRef=useRef(null);
  const [perPage,setPerPage]=useState(9);

  useEffect(()=>{
    const el=containerRef.current; if(!el)return;
    const calc=()=>{
      const w=el.clientWidth;
      const h=window.innerHeight;
      // Card min width 280px + 16px gap → cols
      const cols=Math.max(1,Math.floor((w+16)/(280+16)));
      // Available height: viewport minus ~180px for header/search/padding
      const rows=Math.max(1,Math.floor((h-220)/(200+16)));
      setPerPage(cols*rows);
    };
    const ro=new ResizeObserver(calc);
    ro.observe(el);
    calc();
    return()=>ro.disconnect();
  },[]);

  const filtered=projects.filter(p=>p.name.toLowerCase().includes(search.toLowerCase())||
    (p.description||"").toLowerCase().includes(search.toLowerCase()));
  const totalPages=Math.max(1,Math.ceil(filtered.length/perPage));
  const currentPage=Math.min(page,totalPages);
  const paginated=filtered.slice((currentPage-1)*perPage,currentPage*perPage);
  const handleSearch=(v)=>{setSearch(v);setPage(1);};
  return(
    <div ref={containerRef} style={{flex:1,overflowY:"auto",WebkitOverflowScrolling:"touch",padding:"28px 32px"}}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:6}}>
        <div>
          <h1 style={{fontSize:24,fontWeight:700,color:th.textPrimary,margin:0}}>Projects</h1>
          <p style={{color:th.textMuted,fontSize:14,marginTop:4}}>{filtered.length} project{filtered.length!==1?"s":""}</p>
        </div>
        <button
          type="button"
          title={createGuard.title}
          disabled={createGuard.disabled}
          onClick={()=>{if(!createGuard.disabled)onAddProject();}}
          style={{padding:"10px 18px",borderRadius:8,border:"none",
            background:createGuard.disabled?(th.borderSub||th.border):th.accent,color:"#fff",
            cursor:createGuard.disabled?"not-allowed":"pointer",fontSize:13,fontWeight:600,
            display:"flex",alignItems:"center",gap:6,flexShrink:0,opacity:createGuard.disabled?0.55:1}}>
          + New Project
        </button>
      </div>

      {/* Search */}
      <div style={{position:"relative",maxWidth:320,marginBottom:22}}>
        <span style={{position:"absolute",left:10,top:"50%",transform:"translateY(-50%)",color:th.textFaint,pointerEvents:"none",display:"flex"}}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        </span>
        <input value={search} onChange={e=>handleSearch(e.target.value)} placeholder="Search projects..."
          style={{...mkIS(th),paddingLeft:32,height:36,fontSize:13,borderRadius:20}}/>
        {search&&<button onClick={()=>handleSearch("")} style={{position:"absolute",right:10,top:"50%",transform:"translateY(-50%)",background:"none",border:"none",color:th.textMuted,cursor:"pointer",fontSize:14,lineHeight:1,padding:0}}>×</button>}
      </div>

      {/* Grid */}
      {filtered.length===0?(
        <EmptyState
          type={search?"search":"projects"}
          title={search?`No results for "${search}"`:"No projects yet"}
          subtitle={search?"Try a different search term":"Create your first project to get started"}
          action={!search&&!createGuard.disabled?onAddProject:undefined}
          actionLabel="+ New Project"
        />
      ):(
        <>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))",gap:16,marginBottom:24}}>
            {paginated.map(p=>(
              <ProjectCard key={p.id} project={p} members={members} onClick={()=>onSelectProject(p)}/>
            ))}
          </div>

          {/* Pagination */}
          {totalPages>1&&(
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
              <span style={{color:th.textMuted,fontSize:13}}>
                Showing {(currentPage-1)*perPage+1}–{Math.min(currentPage*perPage,filtered.length)} of {filtered.length}
              </span>
              <div style={{display:"flex",alignItems:"center",gap:4}}>
                <button onClick={()=>setPage(p=>Math.max(1,p-1))} disabled={currentPage===1}
                  style={{height:32,padding:"0 12px",borderRadius:7,border:`1px solid ${th.border}`,background:"none",color:currentPage===1?th.textFaint:th.textPrimary,cursor:currentPage===1?"not-allowed":"pointer",fontSize:13,fontWeight:500}}>
                  ← Prev
                </button>
                {Array.from({length:totalPages},(_,i)=>i+1).map(n=>(
                  <button key={n} onClick={()=>setPage(n)}
                    style={{width:32,height:32,borderRadius:7,border:`1px solid ${n===currentPage?th.accent:th.border}`,background:n===currentPage?th.accent:"none",color:n===currentPage?"#fff":th.textPrimary,cursor:"pointer",fontSize:13,fontWeight:n===currentPage?600:400}}>
                    {n}
                  </button>
                ))}
                <button onClick={()=>setPage(p=>Math.min(totalPages,p+1))} disabled={currentPage===totalPages}
                  style={{height:32,padding:"0 12px",borderRadius:7,border:`1px solid ${th.border}`,background:"none",color:currentPage===totalPages?th.textFaint:th.textPrimary,cursor:currentPage===totalPages?"not-allowed":"pointer",fontSize:13,fontWeight:500}}>
                  Next →
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
