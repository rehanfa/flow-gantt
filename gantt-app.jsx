import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import React from "react";
import { DARK, LIGHT } from "./src/app/theme/theme.js";
import useBreakpoint from "./src/hooks/useBreakpoint.js";
import {
  ThemeCtx,
  ProjectModalCtx,
  TaskFilterCtx,
  ToastCtx,
  AuthCtx,
  useTheme,
  useAuth,
} from "./src/hooks/contexts.js";
import {
  buildAnonymousSession,
} from "./src/domain/services/authService.js";
import { createConfiguredAuthService } from "./src/services/auth/createConfiguredAuthService.js";
import AuthGate from "./src/features/auth/AuthGate.jsx";
import { mapAuthError } from "./src/features/auth/mapAuthError.js";
import { canAccessProtectedShell } from "./src/features/auth/authGuard.js";
import {
  DEFAULT_SHELL_LOCATION,
  clearReturnTo,
  readReturnTo,
  resolveShellLocation,
  writeReturnTo,
} from "./src/features/auth/shellLocation.js";
import {
  TASK_TYPES,
  COLORS_S,
  TYPE_META,
} from "./src/domain/constants/taskConstants.js";
import { SEED_MEMBERS, SEED_PROJECTS } from "./src/domain/seeds/demoSeeds.js";
import {
  findProjectById,
  replaceProjectInList,
} from "./src/domain/repositories/projectRepository.js";
import { saveTaskToProject, deleteTaskFromProject } from "./src/domain/services/taskService.js";
import {
  appendAuthorizedProject,
  removeAuthorizedProject,
} from "./src/domain/services/projectService.js";
import { CAPABILITIES, can as canCapability } from "./src/domain/policy/rbacPolicy.js";
import { resolveProjectRole } from "./src/domain/policy/resolveProjectRole.js";
import { runAuthorized as runAuthorizedAction } from "./src/features/auth/runAuthorized.js";
import { useCapabilities } from "./src/features/auth/useCapabilities.js";
import { guardedProps } from "./src/features/auth/capabilityUi.js";
import {
  uid,
  collectAll,
} from "./src/domain/utils/taskTree.js";
import TaskListView from "./src/features/views/task-list/TaskListView.jsx";
import GanttView from "./src/features/views/gantt/GanttView.jsx";
import SplitView from "./src/features/views/gantt/SplitView.jsx";
import MembersView from "./src/features/views/members/MembersView.jsx";
import DashboardView from "./src/features/views/projects/DashboardView.jsx";
import ProjectsListView from "./src/features/views/projects/ProjectsListView.jsx";
import ProjectDashboardView from "./src/features/views/projects/ProjectDashboardView.jsx";
import {
  TaskModal,
  AddProjectModal,
  ManageGroupsModal,
  ManageTypesModal,
} from "./src/features/modals/ProjectTaskModals.jsx";
import {
  ManageHolidaysInline,
  ManageGroupsInline,
  ManageTypesInline,
} from "./src/features/views/settings/ManageInlineViews.jsx";
import { createCsvHandlers } from "./src/app/shell/createCsvHandlers.js";

// ─── STYLES ──────────────────────────────────────────────────────────────────
const G = ({th}) => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap');
    *{box-sizing:border-box;margin:0;padding:0;}
    html,body,#root{height:100%;min-height:100vh;}
    body{background:${th.rootBg};transition:background .25s;font-family:'Inter',sans-serif;}
    ::-webkit-scrollbar{width:5px;height:5px;}
    ::-webkit-scrollbar-track{background:${th.scrollTrack||"transparent"};border-radius:8px;}
    ::-webkit-scrollbar-thumb{background:${th.scrollThumb};border-radius:8px;}
    ::-webkit-scrollbar-thumb:hover{background:${th.scrollHover};}
    .nav-item:hover{background:${th.navItemHoverBg}!important;border-radius:8px!important;}
    .nav-item.active{background:${th.navItemActiveBg}!important;border-radius:8px!important;color:${th.navItemActiveText}!important;}
    .nav-item.active span{color:${th.navItemActiveText}!important;}
    .row-hover:hover{background:${th.rowHoverBg}!important;}
    .task-list-row.row-hover:hover{background:${th.night?"rgba(255,255,255,0.045)":"rgba(0,0,0,0.032)"}!important;}
    .task-list-add-link:hover span{color:${th.accent}!important;}
    .task-list-add-link:hover{background:${th.night?"rgba(255,255,255,0.04)":"rgba(0,0,0,0.028)"}!important;border-radius:8px;}
    .btn-ghost:hover{background:${th.btnGhostBg}!important;border-radius:6px!important;}
    .task-bar:hover{filter:brightness(1.12);}
    .proj-card:hover{box-shadow:${th.night?"0 4px 24px rgba(96,165,250,0.08),0 1px 0 rgba(255,255,255,0.04)":"0 4px 20px rgba(0,0,0,.10)"}!important;transform:translateY(-2px);transition:all .18s;}
    .stat-card:hover{box-shadow:${th.night?"0 2px 16px rgba(96,165,250,0.07)":"0 4px 16px rgba(0,0,0,.07)"}!important;}
    input:focus,select:focus,textarea:focus{
      outline:none!important;
      border-color:${th.focusOutline}!important;
      box-shadow:0 0 0 3px ${th.focusOutline}${th.night?"33":"22"}!important;
      border-radius:8px!important;
    }
    button:focus-visible,.task-list-row:focus-visible,[role="separator"]:focus-visible{
      outline:2px solid ${th.accent}!important;
      outline-offset:2px!important;
    }
    button:focus:not(:focus-visible){outline:none;}
    .chip:hover{background:${th.chipHoverBg}!important;}
    .proj-tab{display:inline-flex;align-items:center;gap:5px;padding:6px 12px;border-radius:20px;border:none;cursor:pointer;font-size:12.5px;font-weight:500;white-space:nowrap;transition:background .15s,color .15s;min-width:0;}
    .proj-tab.active{background:${th.night?"rgba(96,165,250,0.15)":"#fff"};color:${th.night?th.accentLight:th.textPrimary};box-shadow:${th.night?"0 0 0 1px rgba(96,165,250,0.25)":"0 1px 4px rgba(0,0,0,.10)"};font-weight:600;}
    .proj-tab:not(.active):hover{background:${th.night?"rgba(255,255,255,0.05)":"rgba(0,0,0,.04)"};}
    .proj-tab svg{flex-shrink:0;}
    @keyframes fadeIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
    @keyframes slideIn{from{opacity:0;transform:translateX(-10px)}to{opacity:1;transform:translateX(0)}}
    @keyframes slideInRight{from{opacity:0;transform:translateX(24px)}to{opacity:1;transform:none}}
    @keyframes tooltipIn{from{opacity:0;transform:translateX(-4px)}to{opacity:1;transform:translateX(0)}}
    .fade-in{animation:fadeIn .2s ease both;}
    .slide-in{animation:slideIn .16s ease both;}
    select option{background:${th.inputBg};}
    select{line-height:1.45!important;padding:6px 10px!important;min-height:36px!important;box-sizing:border-box!important;}
    .sidebar-wrap{transition:width .22s cubic-bezier(.4,0,.2,1);}
    .nav-tooltip{position:fixed;background:${th.tooltipBg};border-radius:8px;padding:5px 10px;color:#fff;font-size:12px;font-weight:600;white-space:nowrap;pointer-events:none;z-index:9999;box-shadow:0 4px 20px rgba(0,0,0,.3);animation:tooltipIn .13s ease both;}
    .type-pill{display:inline-flex;align-items:center;gap:3px;padding:2px 7px;border-radius:10px;font-size:10px;font-weight:700;letter-spacing:.3px;text-transform:uppercase;border:1px solid;}
    .status-badge{display:inline-flex;align-items:center;padding:3px 10px;border-radius:20px;font-size:11px;font-weight:500;}
    *{-webkit-tap-highlight-color:transparent;}
    input,select,textarea,button{font-family:inherit;}
    .mobile-drawer-overlay{position:fixed;inset:0;background:rgba(0,0,0,.4);z-index:2000;backdrop-filter:blur(4px);}
    .mobile-drawer{position:fixed;left:0;top:0;bottom:0;z-index:2001;transition:transform .25s cubic-bezier(.4,0,.2,1);}
    /* hide scrollbar on tab row */
    .tab-scroll-row::-webkit-scrollbar{display:none!important;}
    @media(max-width:639px){
      .hide-mobile{display:none!important;}
      .modal-inner{width:calc(100vw - 24px)!important;max-width:100%!important;margin:12px!important;}
    }
  `}</style>
);

function Sidebar({navPage,setNavPage,onAddProject,navCollapsed,setNavCollapsed,night,setNight,zoom,setZoom,iconMode,onSignOut}){
  const th=useTheme();
  const auth=useAuth();
  const session=auth?.session;
  const userLabel=session?.user?.name||session?.user?.email||"Account";
  const {can}=useCapabilities(null);
  const createProjectGuard=guardedProps({allowed:can(CAPABILITIES.PROJECT_CREATE),mode:"disable",actionLabel:"create projects"});
  const {isMobile,isTablet}=useBreakpoint();
  const isSmall=isMobile||isTablet;
  const W=isSmall?Math.min(260,window.innerWidth-48):iconMode?56:240;
  const closeMobile=()=>{if(isSmall)setNavCollapsed(true);};
  const handleAddProject=()=>{if(createProjectGuard.disabled)return;onAddProject();closeMobile();};

  const NAV=[
    {id:"dashboard",label:"Dashboard",icon:(
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>
      </svg>)},
    {id:"projects",label:"Projects",icon:(
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
      </svg>)},
  ];

  // Tooltip wrapper for icon mode
  const sidebarContent=(
    <div style={{
      width:W,height:"100%",
      background:th.sidebarBg,
      borderRight:`1px solid ${th.sidebarBorder}`,
      display:"flex",flexDirection:"column",
      flexShrink:0,overflow:"hidden",
      transition:"width .2s cubic-bezier(.4,0,.2,1)",
    }}>

      {/* ── Logo ── */}
      <div style={{
        padding:iconMode?"14px 11px":"16px 16px 14px",
        display:"flex",alignItems:"center",
        gap:iconMode?0:10,
        flexShrink:0,
        justifyContent:iconMode?"center":"flex-start",
        minHeight:66,
        position:"relative",
      }}>
        <div style={{width:34,height:34,borderRadius:9,background:"#4f6ee8",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,boxShadow:"0 2px 8px rgba(79,110,232,.35)"}}>
          <svg width="22" height="22" viewBox="0 0 32 32" fill="none">
            <rect x="5" y="9" width="10" height="3" rx="1.5" fill="white" opacity="0.95"/>
            <rect x="10" y="15" width="13" height="3" rx="1.5" fill="white" opacity="0.95"/>
            <rect x="7" y="21" width="16" height="3" rx="1.5" fill="white" opacity="0.95"/>
          </svg>
        </div>
        {!iconMode&&(
          <div style={{flex:1,minWidth:0,overflow:"hidden"}}>
            <div style={{fontWeight:700,fontSize:15,color:th.sidebarText,letterSpacing:-.3,lineHeight:1.2,whiteSpace:"nowrap"}}>GanttFlow</div>
            <div style={{fontSize:10,color:th.sidebarTextMuted,marginTop:1,letterSpacing:.2,whiteSpace:"nowrap"}}>Project Management</div>
          </div>
        )}
        {!iconMode&&isSmall&&(
          <button onClick={closeMobile}
            style={{width:26,height:26,background:"none",border:`1px solid ${th.sidebarBorder}`,borderRadius:6,
              color:th.sidebarTextMuted,cursor:"pointer",fontSize:14,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>✕</button>
        )}
      </div>

      <div style={{height:1,background:th.sidebarBorder,margin:`0 ${iconMode?8:14}px`,flexShrink:0}}/>

      {/* ── Nav ── */}
      <div style={{flex:1,padding:`10px ${iconMode?8:8}px`,overflowY:"auto"}}>
        {!iconMode&&<div style={{fontSize:9,fontWeight:700,color:th.sidebarTextMuted,textTransform:"uppercase",letterSpacing:.8,padding:"4px 10px 6px"}}>Navigation</div>}
        {NAV.map(pg=>{
          const active=navPage===pg.id;
          return(
            <div key={pg.id}
                className={`nav-item${active?" active":""}`}
                onClick={()=>{setNavPage(pg.id);closeMobile();}}
                title={iconMode?pg.label:undefined}
                style={{
                  display:"flex",alignItems:"center",
                  gap:iconMode?0:9,
                  justifyContent:iconMode?"center":"flex-start",
                  padding:iconMode?"10px 0":"9px 10px",
                  borderRadius:8,cursor:"pointer",
                  marginBottom:1,
                  color:active?th.navItemActiveText:th.sidebarText,
                  fontWeight:active?600:400,fontSize:13,
                  position:"relative",
                  transition:"background .12s",
                  width:"100%",
                }}>
                {active&&<div style={{position:"absolute",left:0,top:"20%",bottom:"20%",width:3,borderRadius:2,background:th.accent}}/>}
                <span style={{color:active?th.accent:th.sidebarTextMuted,display:"flex",alignItems:"center",flexShrink:0,transition:"color .12s"}}>
                  {pg.icon}
                </span>
                {!iconMode&&pg.label}
            </div>
          );
        })}
      </div>

      <div style={{height:1,background:th.sidebarBorder,margin:`0 ${iconMode?8:14}px`,flexShrink:0}}/>

      {/* ── Bottom controls ── */}
      <div style={{padding:`10px ${iconMode?8:8}px 12px`,flexShrink:0,display:"flex",flexDirection:"column",gap:4}}>

        {!iconMode?(
          <>
            {/* Theme toggle row */}
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"6px 10px",borderRadius:8,marginBottom:2}}>
              <span style={{fontSize:12,color:th.sidebarTextMuted,display:"flex",alignItems:"center",gap:6}}>
                {night
                  ?<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z"/></svg>
                  :<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
                }
                {night?"Dark mode":"Light mode"}
              </span>
              <button onClick={()=>setNight&&setNight(n=>!n)}
                style={{width:38,height:22,borderRadius:11,border:"none",
                  background:night?th.accent:"rgba(0,0,0,0.12)",
                  cursor:"pointer",padding:0,position:"relative",transition:"background .2s",flexShrink:0}}>
                <div style={{position:"absolute",top:3,left:night?18:3,width:16,height:16,borderRadius:"50%",
                  background:"#fff",transition:"left .2s",boxShadow:"0 1px 4px rgba(0,0,0,.2)"}}/>
              </button>
            </div>

            {/* Zoom row */}
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"4px 10px",borderRadius:8,marginBottom:4}}>
              <span style={{fontSize:12,color:th.sidebarTextMuted,display:"flex",alignItems:"center",gap:6}}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>
                Zoom
              </span>
              <div style={{display:"flex",alignItems:"center",gap:4}}>
                <button onClick={()=>setZoom&&setZoom(z=>Math.max(75,z-10))}
                  style={{width:24,height:24,borderRadius:6,border:`1px solid ${th.sidebarBorder}`,background:"none",
                    color:th.sidebarTextMuted,cursor:"pointer",fontSize:14,display:"flex",alignItems:"center",justifyContent:"center"}}
                  className="btn-ghost">−</button>
                <span style={{minWidth:36,textAlign:"center",color:th.sidebarText,fontSize:11,fontWeight:600}}>{zoom}%</span>
                <button onClick={()=>setZoom&&setZoom(z=>Math.min(150,z+10))}
                  style={{width:24,height:24,borderRadius:6,border:`1px solid ${th.sidebarBorder}`,background:"none",
                    color:th.sidebarTextMuted,cursor:"pointer",fontSize:14,display:"flex",alignItems:"center",justifyContent:"center"}}
                  className="btn-ghost">+</button>
              </div>
            </div>

            {/* New Project CTA */}
            <button
              type="button"
              data-testid="project-new"
              title={createProjectGuard.title}
              disabled={createProjectGuard.disabled}
              onClick={handleAddProject}
              style={{width:"100%",padding:"9px 0",borderRadius:8,border:"none",
                background:createProjectGuard.disabled?th.borderSub||th.border:th.accent,color:"#fff",
                cursor:createProjectGuard.disabled?"not-allowed":"pointer",fontSize:13,fontWeight:600,
                display:"flex",alignItems:"center",justifyContent:"center",gap:6,
                boxShadow:createProjectGuard.disabled?"none":"0 2px 8px rgba(79,110,232,.3)",transition:"opacity .15s",
                opacity:createProjectGuard.disabled?0.55:1}}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              New Project
            </button>

            {/* Auth account chrome — shell is auth-gated; always show account + sign out */}
            <div style={{marginTop:2,display:"flex",flexDirection:"column",gap:2}}>
              <div
                data-testid="auth-account"
                title={session?.user?.email||userLabel}
                style={{padding:"6px 10px",borderRadius:8,display:"flex",alignItems:"center",gap:8,minWidth:0}}
              >
                <div style={{width:22,height:22,borderRadius:"50%",background:th.accentSoftBg,color:th.accent,display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,fontWeight:700,flexShrink:0}}>
                  {(userLabel||"U").charAt(0).toUpperCase()}
                </div>
                <div style={{minWidth:0,flex:1}}>
                  <div style={{fontSize:12,fontWeight:600,color:th.sidebarText,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{userLabel}</div>
                  {session?.user?.email&&session?.user?.name?(
                    <div style={{fontSize:10,color:th.sidebarTextMuted,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{session.user.email}</div>
                  ):null}
                </div>
              </div>
              <button
                type="button"
                data-testid="auth-sign-out"
                onClick={()=>{onSignOut?.();closeMobile();}}
                style={{width:"100%",padding:"7px 10px",borderRadius:8,border:"none",background:"none",
                  color:th.sidebarTextMuted,cursor:"pointer",fontSize:12,display:"flex",alignItems:"center",gap:7,
                  transition:"color .12s"}}
                className="btn-ghost">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
                </svg>
                Sign Out
              </button>
            </div>
          </>
        ):(
          /* Icon-mode bottom buttons — same order as expanded: theme, zoom, new project, auth */
          <>
            <button onClick={()=>setNight&&setNight(n=>!n)} title={iconMode?(night?"Light mode":"Dark mode"):undefined}
                style={{width:"100%",height:34,borderRadius:8,border:`1px solid ${th.sidebarBorder}`,background:"none",
                  color:th.sidebarTextMuted,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}>
                {night
                  ?<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
                  :<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z"/></svg>
                }
            </button>
            <div title={iconMode?`Zoom ${zoom}%`:undefined} style={{width:"100%",height:34,borderRadius:8,border:`1px solid ${th.sidebarBorder}`,display:"flex",alignItems:"center",justifyContent:"center",gap:2}}>
                <button onClick={()=>setZoom&&setZoom(z=>Math.max(75,z-10))}
                  style={{flex:1,height:"100%",background:"none",border:"none",color:th.sidebarTextMuted,cursor:"pointer",fontSize:13,display:"flex",alignItems:"center",justifyContent:"center"}}
                  className="btn-ghost">−</button>
                <button onClick={()=>setZoom&&setZoom(z=>Math.min(150,z+10))}
                  style={{flex:1,height:"100%",background:"none",border:"none",color:th.sidebarTextMuted,cursor:"pointer",fontSize:13,display:"flex",alignItems:"center",justifyContent:"center"}}
                  className="btn-ghost">+</button>
            </div>
            <button
              type="button"
              title={createProjectGuard.title||(iconMode?"New Project":undefined)}
              disabled={createProjectGuard.disabled}
              onClick={handleAddProject}
              style={{width:"100%",height:36,borderRadius:8,border:"none",
                  background:createProjectGuard.disabled?th.borderSub||th.border:th.accent,color:"#fff",
                  cursor:createProjectGuard.disabled?"not-allowed":"pointer",
                  display:"flex",alignItems:"center",justifyContent:"center",
                  boxShadow:createProjectGuard.disabled?"none":"0 2px 6px rgba(79,110,232,.3)",
                  opacity:createProjectGuard.disabled?0.55:1}}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            </button>
            <button
              type="button"
              title={iconMode?`Sign out (${userLabel})`:undefined}
              data-testid="auth-sign-out"
              onClick={()=>{onSignOut?.();closeMobile();}}
              style={{width:"100%",height:34,borderRadius:8,border:"none",background:"none",
                color:th.sidebarTextMuted,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}
              className="btn-ghost">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
              </svg>
            </button>
          </>
        )}

      </div>
    </div>
  );

  if(isSmall){
    return(
      <>
        {!navCollapsed&&<div className="mobile-drawer-overlay" onClick={closeMobile}/>}
        <div style={{position:"fixed",left:0,top:0,bottom:0,zIndex:2001,transform:navCollapsed?"translateX(-100%)":"translateX(0)",transition:"transform .25s cubic-bezier(.4,0,.2,1)",width:W}}>
          {sidebarContent}
        </div>
      </>
    );
  }
  return <div style={{display:"flex",alignSelf:"stretch",flexShrink:0}}>{sidebarContent}</div>;
}

// ─── TAB ICONS ────────────────────────────────────────────────────────────────
const TAB_ICONS = {
  "project-dashboard": (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
    </svg>
  ),
  tasks: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/>
      <line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>
    </svg>
  ),
  gantt: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="5" width="8" height="3" rx="1"/><rect x="8" y="10" width="10" height="3" rx="1"/><rect x="5" y="15" width="13" height="3" rx="1"/>
    </svg>
  ),
  split: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="2"/><line x1="12" y1="3" x2="12" y2="21"/>
    </svg>
  ),
  members: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
      <path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
    </svg>
  ),
  groups: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>
    </svg>
  ),
  types: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/>
    </svg>
  ),
};

// ─── PROJECT HEADER + TAB BAR ─────────────────────────────────────────────────
function ProjectHeader({project,activePage,setActivePage,onBack,onEdit,onDelete,onAddTask,csvHandlers}){
  const th=useTheme();
  const {can}=useCapabilities(project);
  const canDeleteProject=can(CAPABILITIES.PROJECT_DELETE);
  const canUpdateProject=can(CAPABILITIES.PROJECT_UPDATE);
  const canCreateTask=can(CAPABILITIES.TASK_CREATE);
  const canImportCsv=can(CAPABILITIES.CSV_IMPORT);
  const canExportCsv=can(CAPABILITIES.CSV_EXPORT);
  const editGuard=guardedProps({allowed:canUpdateProject,mode:"disable",actionLabel:"edit this project"});
  const addTaskGuard=guardedProps({allowed:canCreateTask,mode:"disable",actionLabel:"add tasks"});
  const {isMobile,isTablet}=useBreakpoint();
  const isSmall=isMobile||isTablet;
  const [moreOpen,setMoreOpen]=useState(false);
  const moreRef=useRef(null);
  const headerRowRef=useRef(null);
  const [headerNarrow,setHeaderNarrow]=useState(false);
  useEffect(()=>{
    const el=headerRowRef.current; if(!el)return;
    const ro=new ResizeObserver(([e])=>setHeaderNarrow(e.contentRect.width<780));
    ro.observe(el); return()=>ro.disconnect();
  },[]);
  const hideMeta=isSmall||headerNarrow;
  useEffect(()=>{
    if(!moreOpen)return;
    const h=(e)=>{if(moreRef.current&&!moreRef.current.contains(e.target))setMoreOpen(false);};
    document.addEventListener("mousedown",h);return()=>document.removeEventListener("mousedown",h);
  },[moreOpen]);

  const allTasks=useMemo(()=>collectAll(project.tasks||[]),[project.tasks]);
  const total=allTasks.length;
  const pct=total?Math.round(allTasks.reduce((s,t)=>s+(t.progress||0),0)/total):0;
  const validDate=(s)=>s&&typeof s==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!isNaN(new Date(s));
  const dates=allTasks.filter(t=>validDate(t.startDate)).map(t=>t.startDate).sort();
  const endDates=allTasks.filter(t=>validDate(t.endDate)).map(t=>t.endDate).sort();
  const startD=dates[0],endD=endDates[endDates.length-1];
  const fmtDate=(s)=>{if(!s)return"";const d=new Date(s);return isNaN(d)?"":d.toLocaleDateString("en-US",{month:"short",day:"numeric",year:"2-digit"});};
  const memberCount=(project.members||[]).length;
  const statusColors={Active:"#22c55e",Planning:"#f59e0b",Completed:"#3b82f6",Paused:"#9ca3af"};
  const projStatus=project.status||"Active";
  const statusColor=statusColors[projStatus]||"#9ca3af";

  const TABS=[
    {id:"project-dashboard",label:"Dashboard"},
    {id:"tasks",label:"Tasks"},
    {id:"gantt",label:"Gantt"},
    {id:"split",label:"Split"},
    {id:"members",label:"Members"},
    {id:"groups",label:"Groups"},
    {id:"types",label:"Types"},
    {id:"holidays",label:"Holidays"},
  ];

  // Compute badge counts for tabs
  const allTabTasks=useMemo(()=>collectAll(project.tasks||[]),[project.tasks]);
  const todayTab=new Date(); todayTab.setHours(0,0,0,0);
  const overdueCount=allTabTasks.filter(t=>t.endDate&&new Date(t.endDate)<todayTab&&t.status!=="Done").length;
  const TAB_BADGES={
    tasks: allTabTasks.length>0?allTabTasks.length:null,
    gantt: allTabTasks.length>0?allTabTasks.length:null,
    members: memberCount>0?memberCount:null,
  };
  const TAB_ALERTS={
    tasks: overdueCount>0?overdueCount:null,
  };

  const BtnRow=({icon,label,onClick,isImport,onChange,color})=>(
    isImport
      ?<label style={{display:"flex",alignItems:"center",gap:9,padding:"8px 14px",fontSize:12,
          color:color||th.textPrimary,cursor:"pointer",width:"100%",boxSizing:"border-box",borderRadius:7}}
          className="row-hover">
          <span style={{color:color||th.textMuted,display:"flex",flexShrink:0}}>{icon}</span>{label}
          <input type="file" accept=".csv" style={{display:"none"}} onChange={(e)=>{onChange(e);setMoreOpen(false);}}/>
        </label>
      :<button onClick={()=>{onClick();setMoreOpen(false);}}
          style={{display:"flex",alignItems:"center",gap:9,padding:"8px 14px",fontSize:12,
            color:color||th.textPrimary,background:"none",border:"none",cursor:"pointer",
            width:"100%",textAlign:"left",borderRadius:7}}
          className="row-hover">
          <span style={{color:color||th.textMuted,display:"flex",flexShrink:0}}>{icon}</span>{label}
        </button>
  );

  return(
    <div style={{flexShrink:0,background:th.rootBg,borderBottom:`1px solid ${th.border}`}}>

      {/* ── Row 1: breadcrumb + project info + actions ── */}
      <div ref={headerRowRef} style={{display:"flex",alignItems:"center",gap:10,padding:"10px 20px",minWidth:0,overflow:"visible"}}>

        {/* Back breadcrumb */}
        <button onClick={onBack}
          style={{display:"flex",alignItems:"center",gap:4,background:"none",border:"none",
            color:th.textMuted,cursor:"pointer",fontSize:12,padding:"4px 6px",
            borderRadius:6,flexShrink:0,whiteSpace:"nowrap"}}
          className="btn-ghost">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
          Projects
        </button>

        <span style={{color:th.border,fontSize:14,flexShrink:0}}>/</span>

        {/* Project colour dot + name */}
        <div style={{display:"flex",alignItems:"center",gap:7,flex:1,minWidth:0}}>
          <span style={{width:10,height:10,borderRadius:"50%",background:project.color||th.accent,flexShrink:0,display:"inline-block"}}/>
          <span style={{fontSize:15,fontWeight:700,color:th.textPrimary,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{project.name}</span>
          <span style={{background:statusColor+"18",color:statusColor,fontSize:10,padding:"2px 8px",
            borderRadius:20,flexShrink:0,fontWeight:600,border:`1px solid ${statusColor}30`,
            display:hideMeta?"none":"inline-flex",alignItems:"center"}}>
            {projStatus}
          </span>
        </div>

        {/* Meta: dates + progress — hidden when narrow */}
        {!hideMeta&&(
          <div style={{display:"flex",alignItems:"center",gap:14,flexShrink:0}}>
            {startD&&endD&&(
              <span style={{color:th.textMuted,fontSize:11,display:"flex",alignItems:"center",gap:4,whiteSpace:"nowrap"}}>
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                {fmtDate(startD)} – {fmtDate(endD)}
              </span>
            )}
            <span style={{color:th.textMuted,fontSize:11,display:"flex",alignItems:"center",gap:6,whiteSpace:"nowrap"}}>
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
              {memberCount}
            </span>
            <div style={{display:"flex",alignItems:"center",gap:6}}>
              <div style={{width:80,height:4,borderRadius:2,background:th.border,overflow:"hidden"}}>
                <div style={{width:`${pct}%`,height:"100%",background:project.color||th.accent,borderRadius:2,transition:"width .3s"}}/>
              </div>
              <span style={{fontSize:11,fontWeight:600,color:th.textPrimary,minWidth:28}}>{pct}%</span>
            </div>
          </div>
        )}

        {/* Actions */}
        <div style={{display:"flex",gap:5,alignItems:"center",flexShrink:0}}>
          <button
            type="button"
            data-testid="project-edit"
            title={editGuard.title}
            disabled={editGuard.disabled}
            onClick={()=>{if(!editGuard.disabled)onEdit();}}
            style={{display:"flex",alignItems:"center",gap:4,padding:"5px 10px",borderRadius:7,
              border:`1px solid ${th.border}`,background:"none",color:editGuard.disabled?th.textFaint:th.textMuted,
              cursor:editGuard.disabled?"not-allowed":"pointer",fontSize:11,fontWeight:500,whiteSpace:"nowrap",
              opacity:editGuard.disabled?0.55:1}}
            className="btn-ghost">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            {!isMobile&&"Edit"}
          </button>
          {canDeleteProject&&(
            <button type="button" onClick={onDelete} data-testid="project-delete"
              style={{display:"flex",alignItems:"center",gap:4,padding:"5px 10px",borderRadius:7,
                border:"1px solid #fecaca",background:"none",color:"#ef4444",
                cursor:"pointer",fontSize:11,fontWeight:500,whiteSpace:"nowrap"}}>
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
              {!isMobile&&"Delete"}
            </button>
          )}

          {/* ⋯ More — CSV import/export */}
          {csvHandlers&&(canImportCsv||canExportCsv)&&(
            <div ref={moreRef} style={{position:"relative"}}>
              <button type="button" onClick={()=>setMoreOpen(v=>!v)}
                style={{display:"flex",alignItems:"center",gap:4,padding:"5px 10px",borderRadius:7,
                  border:`1px solid ${moreOpen?th.accent:th.border}`,
                  background:moreOpen?th.accent+"12":"none",
                  color:moreOpen?th.accent:th.textMuted,
                  cursor:"pointer",fontSize:11,fontWeight:500,whiteSpace:"nowrap",
                  transition:"all .15s"}}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                </svg>
                {!isMobile&&"CSV"}
              </button>
              {moreOpen&&(
                <div style={{position:"absolute",right:0,top:"calc(100% + 6px)",
                  zIndex:9000,width:220,
                  background:th.cardBg,border:`1px solid ${th.border}`,
                  borderRadius:12,boxShadow:"0 8px 30px rgba(0,0,0,.12)",
                  padding:"6px",animation:"fadeIn .12s ease",
                  overflow:"hidden"}}>

                  {/* Tasks section */}
                  <div style={{padding:"4px 10px 3px",fontSize:9,fontWeight:700,color:"#4f6ee8",textTransform:"uppercase",letterSpacing:.7}}>Tasks</div>
                  {canImportCsv&&<BtnRow isImport icon={<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>} label="Import Tasks" onChange={csvHandlers.importTasks}/>}
                  {canExportCsv&&<BtnRow icon={<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>} label="Export Tasks" onClick={csvHandlers.exportTasks}/>}
                  {canImportCsv&&<BtnRow icon={<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>} label="Tasks Template" onClick={csvHandlers.templateTasks}/>}

                  <div style={{height:1,background:th.border,margin:"5px 8px"}}/>

                  {/* Members section */}
                  <div style={{padding:"4px 10px 3px",fontSize:9,fontWeight:700,color:"#8b5cf6",textTransform:"uppercase",letterSpacing:.7}}>Members</div>
                  {canImportCsv&&<BtnRow isImport icon={<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>} label="Import Members" onChange={csvHandlers.importMembers}/>}
                  {canExportCsv&&<BtnRow icon={<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>} label="Export Members" onClick={csvHandlers.exportMembers}/>}
                  {canImportCsv&&<BtnRow icon={<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>} label="Members Template" onClick={csvHandlers.templateMembers}/>}

                  <div style={{height:1,background:th.border,margin:"5px 8px"}}/>

                  {/* Holidays section */}
                  <div style={{padding:"4px 10px 3px",fontSize:9,fontWeight:700,color:"#f59e0b",textTransform:"uppercase",letterSpacing:.7}}>Holidays</div>
                  {canImportCsv&&<BtnRow isImport icon={<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>} label="Import Holidays" onChange={csvHandlers.importHolidays}/>}
                  {canExportCsv&&<BtnRow icon={<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>} label="Export Holidays" onClick={csvHandlers.exportHolidays}/>}
                  {canImportCsv&&<BtnRow icon={<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>} label="Holidays Template" onClick={csvHandlers.templateHolidays}/>}
                </div>
              )}
            </div>
          )}

          {!hideMeta&&(
            <button
              type="button"
              data-testid="project-add-task"
              title={addTaskGuard.title}
              disabled={addTaskGuard.disabled}
              onClick={()=>{if(!addTaskGuard.disabled)onAddTask();}}
              style={{display:"flex",alignItems:"center",gap:5,padding:"5px 14px",borderRadius:20,
                border:"none",background:addTaskGuard.disabled?(th.borderSub||th.border):th.accent,color:"#fff",
                cursor:addTaskGuard.disabled?"not-allowed":"pointer",
                fontSize:12,fontWeight:600,whiteSpace:"nowrap",marginLeft:4,
                opacity:addTaskGuard.disabled?0.55:1}}>
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              Add Task
            </button>
          )}
        </div>
      </div>

      {/* ── Row 2: Tab bar — desktop only ── */}
      {!isSmall&&(
        <div style={{display:"flex",alignItems:"center",padding:"0 12px 0 16px",gap:0,borderTop:`1px solid ${th.border}22`}}>
          <div className="tab-scroll-row" style={{display:"flex",alignItems:"center",flex:1,minWidth:0,
            overflowX:"auto",WebkitOverflowScrolling:"touch",scrollbarWidth:"none",msOverflowStyle:"none"}}>
            {TABS.map(tab=>{
              const active=activePage===tab.id;
              const icon=TAB_ICONS[tab.id];
              const badge=TAB_BADGES[tab.id];
              const alert=TAB_ALERTS[tab.id];
              return(
                <button key={tab.id} onClick={()=>setActivePage(tab.id)}
                  style={{
                    display:"inline-flex",alignItems:"center",gap:5,
                    padding:"10px 12px",
                    border:"none",
                    borderBottom:active?`2px solid ${th.accent}`:"2px solid transparent",
                    borderTop:"2px solid transparent",
                    background:"none",
                    cursor:"pointer",
                    fontSize:12,
                    fontWeight:active?600:400,
                    color:active?th.accent:th.textMuted,
                    whiteSpace:"nowrap",
                    flexShrink:0,
                    transition:"color .12s, border-color .12s",
                    marginBottom:-1,
                  }}>
                  <span style={{display:"flex",alignItems:"center",opacity:active?1:0.6}}>
                    {icon}
                  </span>
                  {tab.label}
                  {badge!=null&&(
                    <span style={{
                      fontSize:9,fontWeight:600,padding:"0 5px",borderRadius:6,lineHeight:"15px",
                      background:active?(th.night?"rgba(255,255,255,0.08)":th.accent+"18"):(th.night?"rgba(255,255,255,0.05)":"rgba(0,0,0,0.04)"),
                      color:active?th.accent:th.textFaint,marginLeft:2,
                    }}>{badge}</span>
                  )}
                  {alert!=null&&(
                    <span
                      title={`${alert} overdue task${alert===1?"":"s"}`}
                      aria-label={`${alert} overdue task${alert===1?"":"s"}`}
                      style={{width:7,height:7,borderRadius:"50%",background:"#ef4444",marginLeft:2,flexShrink:0}}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── ROOT APP ─────────────────────────────────────────────────────────────────
// ─── TOAST CONTAINER ─────────────────────────────────────────────────────────
function ToastContainer({toasts}){
  const ICONS={success:(
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
  ),error:(
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
  ),info:(
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
  ),delete:(
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>
  )};
  const COLORS={success:"#22c55e",error:"#ef4444",info:"#3b82f6",delete:"#f97316"};
  return(
    <div style={{position:"fixed",top:20,right:20,zIndex:99999,display:"flex",flexDirection:"column",gap:8,pointerEvents:"none"}}>
      {toasts.map(t=>(
        <div key={t.id} style={{
          display:"flex",alignItems:"center",gap:9,
          padding:"10px 16px",borderRadius:10,
          background:COLORS[t.type]||COLORS.success,
          color:"#fff",
          fontSize:13,fontWeight:500,
          boxShadow:"0 4px 20px rgba(0,0,0,.18)",
          animation:"slideInRight .2s cubic-bezier(.4,0,.2,1)",
          pointerEvents:"auto",
          maxWidth:320,
        }}>
          <span style={{flexShrink:0,display:"flex"}}>{ICONS[t.type]||ICONS.success}</span>
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}

// ─── COMMAND PALETTE ─────────────────────────────────────────────────────────
function CommandPalette({projects,onClose,onSelectProject,onAddProject,onAddTask,activeProject}){
  const th=useTheme();
  const {can:canActive}=useCapabilities(activeProject);
  const {can:canGlobal}=useCapabilities(null);
  const [query,setQuery]=useState("");
  const inputRef=useRef(null);
  useEffect(()=>{inputRef.current?.focus();},[]);

  const allTasks=useMemo(()=>
    projects.flatMap(p=>collectAll(p.tasks||[]).map(t=>({...t,_project:p})))
  ,[projects]);

  const q=query.toLowerCase().trim();

  // Actions
  const ACTIONS=[
    {id:"new-task",label:"New Task",icon:"✚",desc:"Create a task in current project",show:!!activeProject&&canActive(CAPABILITIES.TASK_CREATE),action:()=>{onAddTask();onClose();}},
    {id:"new-project",label:"New Project",icon:"📁",desc:"Create a new project",show:canGlobal(CAPABILITIES.PROJECT_CREATE),action:()=>{onAddProject();onClose();}},
    {id:"go-dashboard",label:"Go to Dashboard",icon:"⊞",desc:"Main dashboard",show:true,action:()=>{onSelectProject(null,"dashboard");onClose();}},
    {id:"go-projects",label:"Go to Projects",icon:"⊟",desc:"Projects list",show:true,action:()=>{onSelectProject(null,"projects");onClose();}},
  ].filter(a=>a.show&&(!q||a.label.toLowerCase().includes(q)||a.desc.toLowerCase().includes(q)));

  // Projects
  const matchProjects=q?projects.filter(p=>p.name.toLowerCase().includes(q)):projects.slice(0,5);

  // Tasks
  const matchTasks=q?allTasks.filter(t=>t.name.toLowerCase().includes(q)).slice(0,6):[];

  // All results grouped
  const sections=[
    ACTIONS.length&&{title:"Actions",items:ACTIONS.map(a=>({type:"action",...a}))},
    matchProjects.length&&{title:"Projects",items:matchProjects.map(p=>({type:"project",id:p.id,label:p.name,desc:`${collectAll(p.tasks||[]).length} tasks`,color:p.color,action:()=>{onSelectProject(p);onClose();}}))},
    matchTasks.length&&{title:"Tasks",items:matchTasks.map(t=>({type:"task",id:t.id,label:t.name,desc:t._project.name,color:COLORS_S[t.status],status:t.status,action:()=>{onSelectProject(t._project);onClose();}}))},
  ].filter(Boolean);

  const allItems=sections.flatMap(s=>s.items);
  const [sel,setSel]=useState(0);
  useEffect(()=>setSel(0),[query]);

  const handleKey=(e)=>{
    if(e.key==="ArrowDown"){e.preventDefault();setSel(s=>Math.min(s+1,allItems.length-1));}
    if(e.key==="ArrowUp"){e.preventDefault();setSel(s=>Math.max(s-1,0));}
    if(e.key==="Enter"&&allItems[sel]){allItems[sel].action();}
    if(e.key==="Escape"){onClose();}
  };

  let itemIdx=0;
  return(
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.5)",zIndex:99999,display:"flex",alignItems:"flex-start",justifyContent:"center",padding:"15vh 16px 0"}}
      onClick={onClose}>
      <div style={{width:"100%",maxWidth:560,background:th.cardBg,borderRadius:14,
        boxShadow:"0 24px 80px rgba(0,0,0,.3)",overflow:"hidden",animation:"fadeIn .12s ease"}}
        onClick={e=>e.stopPropagation()}>
        {/* Search input */}
        <div style={{display:"flex",alignItems:"center",gap:10,padding:"14px 16px",borderBottom:`1px solid ${th.border}`}}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={th.textMuted} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input ref={inputRef} value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={handleKey}
            placeholder="Search tasks, projects, or type a command…"
            style={{flex:1,background:"none",border:"none",outline:"none",fontSize:15,color:th.textPrimary,fontFamily:"inherit"}}/>
          <kbd style={{fontSize:10,padding:"2px 6px",borderRadius:5,background:th.border,color:th.textMuted,fontFamily:"inherit"}}>ESC</kbd>
        </div>
        {/* Results */}
        <div style={{maxHeight:360,overflowY:"auto"}}>
          {sections.length===0?(
            <div style={{padding:"32px 16px",textAlign:"center",color:th.textMuted,fontSize:13}}>No results for "{query}"</div>
          ):sections.map(sec=>(
            <div key={sec.title}>
              <div style={{padding:"8px 16px 4px",fontSize:9,fontWeight:700,color:th.textFaint,textTransform:"uppercase",letterSpacing:.8}}>{sec.title}</div>
              {sec.items.map(item=>{
                const isSelected=itemIdx===sel;
                const myIdx=itemIdx++;
                return(
                  <div key={item.id} onClick={item.action}
                    onMouseEnter={()=>setSel(myIdx)}
                    style={{display:"flex",alignItems:"center",gap:10,padding:"9px 16px",cursor:"pointer",
                      background:isSelected?(th.night?"rgba(255,255,255,0.08)":th.accent+"0f"):"transparent",
                      transition:"background .08s"}}>
                    {item.type==="project"?(
                      <div style={{width:28,height:28,borderRadius:7,background:item.color||th.accent,flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center"}}>
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
                      </div>
                    ):item.type==="task"?(
                      <div style={{width:28,height:28,borderRadius:7,background:(item.color||"#9ca3af")+"20",flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center"}}>
                        <div style={{width:8,height:8,borderRadius:"50%",background:item.color||"#9ca3af"}}/>
                      </div>
                    ):(
                      <div style={{width:28,height:28,borderRadius:7,background:th.accent+"15",flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,color:th.accent}}>{item.icon}</div>
                    )}
                    <div style={{flex:1,minWidth:0}}>
                      <div style={{fontSize:13,fontWeight:500,color:isSelected?th.accent:th.textPrimary,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{item.label}</div>
                      {item.desc&&<div style={{fontSize:11,color:th.textMuted,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{item.desc}</div>}
                    </div>
                    {isSelected&&<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={th.accent} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
        {/* Footer */}
        <div style={{padding:"8px 16px",borderTop:`1px solid ${th.border}`,display:"flex",gap:12,alignItems:"center"}}>
          {[["↑↓","Navigate"],["↵","Select"],["ESC","Close"]].map(([k,l])=>(
            <span key={k} style={{display:"flex",alignItems:"center",gap:4,fontSize:11,color:th.textFaint}}>
              <kbd style={{padding:"1px 5px",borderRadius:4,background:th.border,fontSize:10,color:th.textMuted,fontFamily:"inherit"}}>{k}</kbd>{l}
            </span>
          ))}
          <span style={{marginLeft:"auto",fontSize:11,color:th.textFaint}}>⌘K to toggle</span>
        </div>
      </div>
    </div>
  );
}

// ─── SHORTCUTS HELP OVERLAY ───────────────────────────────────────────────────
function ShortcutsHelp({onClose}){
  const th=useTheme();
  const GROUPS=[
    {title:"Navigation",shortcuts:[
      ["⌘K","Open command palette"],
      ["1","Go to Dashboard"],
      ["2","Go to Projects"],
      ["← →","Switch project tabs"],
    ]},
    {title:"Actions",shortcuts:[
      ["N","New task (in project)"],
      ["P","New project"],
      ["?","Show this help"],
      ["Esc","Close modal / palette"],
    ]},
    {title:"View",shortcuts:[
      ["⌘ +","Zoom in"],
      ["⌘ −","Zoom out"],
    ]},
  ];
  return(
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.5)",zIndex:99999,display:"flex",alignItems:"center",justifyContent:"center",padding:16}}
      onClick={onClose}>
      <div style={{background:th.cardBg,borderRadius:14,boxShadow:"0 24px 80px rgba(0,0,0,.3)",
        padding:"24px",width:"100%",maxWidth:440,animation:"fadeIn .12s ease"}}
        onClick={e=>e.stopPropagation()}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:20}}>
          <div>
            <div style={{fontSize:16,fontWeight:700,color:th.textPrimary}}>Keyboard Shortcuts</div>
            <div style={{fontSize:12,color:th.textMuted,marginTop:2}}>Press ? anytime to show this</div>
          </div>
          <button onClick={onClose}
            style={{width:28,height:28,borderRadius:7,border:`1px solid ${th.border}`,background:"none",
              color:th.textMuted,cursor:"pointer",fontSize:15,display:"flex",alignItems:"center",justifyContent:"center"}}>✕</button>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:20}}>
          {GROUPS.map(g=>(
            <div key={g.title}>
              <div style={{fontSize:10,fontWeight:700,color:th.textFaint,textTransform:"uppercase",letterSpacing:.8,marginBottom:10}}>{g.title}</div>
              <div style={{display:"flex",flexDirection:"column",gap:7}}>
                {g.shortcuts.map(([key,label])=>(
                  <div key={key} style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:8}}>
                    <span style={{fontSize:11,color:th.textMuted}}>{label}</span>
                    <kbd style={{fontSize:10,padding:"2px 7px",borderRadius:5,
                      background:th.night?"rgba(255,255,255,0.08)":th.border,
                      color:th.textPrimary,border:`1px solid ${th.border}`,
                      fontFamily:"inherit",whiteSpace:"nowrap",flexShrink:0}}>{key}</kbd>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function App(){
  const [toasts,setToasts]=useState([]);
  const showToast=useCallback((message,type="success")=>{
    const id=Date.now()+Math.random();
    setToasts(prev=>[...prev,{id,message,type}]);
    setTimeout(()=>setToasts(prev=>prev.filter(t=>t.id!==id)),2800);
  },[]);
  const authService=useMemo(()=>createConfiguredAuthService(),[]);
  const [session,setSession]=useState(()=>buildAnonymousSession({reason:"bootstrapping"}));
  const [authStatus,setAuthStatus]=useState("loading");
  const [locationRestored,setLocationRestored]=useState(false);
  const [projects,setProjects]=useState(SEED_PROJECTS);
  const [members,setMembers]=useState(SEED_MEMBERS);
  // Navigation state
  const [navPage,setNavPage]=useState("dashboard"); // "dashboard" | "projects" | "project"
  const [activeProject,setActiveProject]=useState(null);
  const [activePage,setActivePage]=useState("project-dashboard");
  // Modals
  const [showAddProject,setShowAddProject]=useState(false);
  const [editProjectData,setEditProjectData]=useState(null);
  const [showManageGroups,setShowManageGroups]=useState(false);
  const [showManageTypes,setShowManageTypes]=useState(false);
  const [showAddTask,setShowAddTask]=useState(false);
  const [showCmdPalette,setShowCmdPalette]=useState(false);
  const [showShortcuts,setShowShortcuts]=useState(false);
  const [navCollapsed,setNavCollapsed]=useState(true);
  const [iconMode,setIconMode]=useState(false);
  const [projectModal,setProjectModal]=useState(null);
  const [taskFilter,setTaskFilter]=useState(null); // {filterS, filterOverdue} passed to TaskListView on mount
  const [night,setNight]=useState(false);
  const [zoom,setZoom]=useState(100);
  const th=night?DARK:LIGHT;
  const {isMobile,isTablet}=useBreakpoint();
  const isSmall=isMobile||isTablet;
  const shellProtected=canAccessProtectedShell(session,authStatus);

  useEffect(()=>{if(isSmall)setNavCollapsed(true);},[isSmall]);

  const resetProtectedShellState=useCallback(()=>{
    setNavPage(DEFAULT_SHELL_LOCATION.navPage);
    setActivePage(DEFAULT_SHELL_LOCATION.activePage);
    setActiveProject(null);
    setTaskFilter(null);
    setShowAddProject(false);
    setEditProjectData(null);
    setShowManageGroups(false);
    setShowManageTypes(false);
    setShowAddTask(false);
    setShowCmdPalette(false);
    setShowShortcuts(false);
    setProjectModal(null);
  },[]);

  const applyReturnTo=useCallback((projectsList)=>{
    const snapshot=readReturnTo();
    const resolved=resolveShellLocation(snapshot||DEFAULT_SHELL_LOCATION,projectsList);
    if(resolved.navPage==="project"&&resolved.project){
      setActiveProject(resolved.project);
      setNavPage("project");
      setActivePage(resolved.activePage||"project-dashboard");
    }else{
      setActiveProject(null);
      setNavPage(resolved.navPage||"dashboard");
      setActivePage(DEFAULT_SHELL_LOCATION.activePage);
    }
    clearReturnTo();
    setLocationRestored(true);
  },[]);

  const captureReturnTo=useCallback(()=>{
    writeReturnTo({
      navPage,
      activePage,
      projectId:activeProject?.id||null,
    });
  },[navPage,activePage,activeProject]);

  const wasProtectedRef=useRef(false);
  const signingOutRef=useRef(false);

  const refreshSessionState=useCallback(async()=>{
    try{
      const next=await authService.getSession();
      setSession(next);
      setAuthStatus(next?.status||"anonymous");
      return next;
    }catch(err){
      const anonymous=buildAnonymousSession({reason:"session_refresh_failed"});
      setSession(anonymous);
      setAuthStatus("anonymous");
      showToast(mapAuthError(err).message,"error");
      return anonymous;
    }
  },[authService,showToast]);

  const handleSignOut=useCallback(async()=>{
    signingOutRef.current=true;
    clearReturnTo();
    resetProtectedShellState();
    setLocationRestored(false);
    try{
      const next=await authService.signOut();
      setSession(next);
      setAuthStatus(next?.status||"anonymous");
      showToast("Signed out","info");
    }catch(err){
      const anonymous=buildAnonymousSession({reason:"sign_out_failed"});
      setSession(anonymous);
      setAuthStatus("anonymous");
      showToast(mapAuthError(err).message,"error");
    }finally{
      wasProtectedRef.current=false;
      signingOutRef.current=false;
    }
  },[authService,showToast,resetProtectedShellState]);

  useEffect(()=>{
    let cancelled=false;
    (async()=>{
      try{
        const next=await authService.getSession();
        if(cancelled)return;
        setSession(next);
        setAuthStatus(next?.status||"anonymous");
      }catch(err){
        if(cancelled)return;
        setSession(buildAnonymousSession({reason:"bootstrap_failed"}));
        setAuthStatus("anonymous");
        showToast(mapAuthError(err).message,"error");
      }
    })();
    return()=>{cancelled=true;};
  },[authService,showToast]);

  // Restore shell location once after authenticated bootstrap / sign-in.
  useEffect(()=>{
    if(!shellProtected||locationRestored)return;
    applyReturnTo(projects);
  },[shellProtected,locationRestored,projects,applyReturnTo]);

  // If session drops while using the shell, stash return-to then gate.
  useEffect(()=>{
    if(shellProtected){
      wasProtectedRef.current=true;
      return;
    }
    if(signingOutRef.current){
      wasProtectedRef.current=false;
      return;
    }
    if(wasProtectedRef.current&&authStatus!=="loading"){
      captureReturnTo();
      resetProtectedShellState();
      setLocationRestored(false);
      wasProtectedRef.current=false;
    }
  },[shellProtected,authStatus,captureReturnTo,resetProtectedShellState]);

  const handleAuthSuccess=useCallback(()=>{
    setLocationRestored(false);
  },[]);

  const authValue=useMemo(()=>({
    session,
    status:authStatus,
    authService,
    setSession:(next)=>{
      setSession(next);
      setAuthStatus(next?.status||"anonymous");
    },
    refreshSessionState,
    signOut:handleSignOut,
  }),[session,authStatus,authService,refreshSessionState,handleSignOut]);

  const resolveRoleForProject=useCallback((project)=>resolveProjectRole({session,project}),[session]);

  const runAuthorized=useCallback((fn)=>runAuthorizedAction(
    fn,
    (err)=>showToast(err.message||"You do not have permission for this action.","error")
  ),[showToast]);

  const updateProject=useCallback((updated)=>{
    if(!updated)return;
    setProjects(p=>replaceProjectInList(p,updated));
    if(activeProject?.id===updated.id)setActiveProject(updated);
  },[activeProject]);

  const addProject=(p)=>{
    const role=resolveRoleForProject(null);
    const next=runAuthorized(()=>appendAuthorizedProject(projects,p,role));
    if(!next)return;
    setProjects(next);
    setActiveProject(p);
    setNavPage("project");
    setActivePage("project-dashboard");
    setTaskFilter(null);
    showToast(`Project "${p.name}" created`,"success");
  };

  useEffect(()=>{
    if(activeProject){const fresh=projects.find(p=>p.id===activeProject.id);if(fresh&&fresh!==activeProject)setActiveProject(fresh);}
  },[projects]);

  useEffect(()=>{
    // Set page title and favicon
    document.title="GanttFlow";
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
      <rect width="32" height="32" rx="8" fill="#4f6ee8"/>
      <rect x="5" y="9" width="10" height="3" rx="1.5" fill="white" opacity="0.9"/>
      <rect x="10" y="15" width="13" height="3" rx="1.5" fill="white" opacity="0.9"/>
      <rect x="7" y="21" width="16" height="3" rx="1.5" fill="white" opacity="0.9"/>
    </svg>`;
    const url="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg);
    let link=document.querySelector("link[rel~='icon']");
    if(!link){link=document.createElement("link");link.rel="icon";document.head.appendChild(link);}
    link.href=url;
  },[]);

  useEffect(()=>{
    const onKey=(e)=>{
      const tag=document.activeElement?.tagName;
      const inInput=tag==="INPUT"||tag==="TEXTAREA"||tag==="SELECT"||document.activeElement?.isContentEditable;

      // Always-on shortcuts
      if((e.ctrlKey||e.metaKey)&&(e.key==="="||e.key==="+")){e.preventDefault();setZoom(z=>Math.min(150,z+10));return;}
      if((e.ctrlKey||e.metaKey)&&e.key==="-"){e.preventDefault();setZoom(z=>Math.max(75,z-10));return;}

      // ⌘K / Ctrl+K — command palette
      if((e.ctrlKey||e.metaKey)&&e.key==="k"){e.preventDefault();setShowShortcuts(false);setShowCmdPalette(v=>!v);return;}

      // Escape — close modals / palette
      if(e.key==="Escape"){
        if(showCmdPalette){setShowCmdPalette(false);return;}
        if(showShortcuts){setShowShortcuts(false);return;}
        return;
      }

      // ? — shortcuts help (not in input)
      if(!inInput&&e.key==="?"){setShowShortcuts(v=>!v);return;}

      // Skip remaining shortcuts when typing in inputs or modal is open
      if(inInput||projectModal||!shellProtected)return;

      // N — new task (when in project view)
      if(e.key==="n"&&navPage==="project"&&activeProject){
        e.preventDefault();
        setShowShortcuts(false);
        if(!canCapability(resolveRoleForProject(activeProject),CAPABILITIES.TASK_CREATE))return;
        setShowAddTask(true);
        return;
      }
      // P — new project
      if(e.key==="p"&&!e.ctrlKey&&!e.metaKey){
        e.preventDefault();
        setShowShortcuts(false);
        if(!canCapability(resolveRoleForProject(null),CAPABILITIES.PROJECT_CREATE))return;
        setShowAddProject(true);
        return;
      }
      // Go to Dashboard / Projects
      if(e.key==="1"){setShowShortcuts(false);setNavPage("dashboard");setActiveProject(null);return;}
      if(e.key==="2"){setShowShortcuts(false);setNavPage("projects");setActiveProject(null);return;}
      // Tab navigation within project
      if(navPage==="project"&&activeProject){
        const PAGES=["project-dashboard","tasks","gantt","split","members"];
        const idx=PAGES.indexOf(activePage);
        if(e.key==="ArrowRight"&&!e.shiftKey&&idx<PAGES.length-1){e.preventDefault();setShowShortcuts(false);setActivePage(PAGES[idx+1]);return;}
        if(e.key==="ArrowLeft"&&!e.shiftKey&&idx>0){e.preventDefault();setShowShortcuts(false);setActivePage(PAGES[idx-1]);return;}
      }
    };
    window.addEventListener("keydown",onKey);
    return()=>window.removeEventListener("keydown",onKey);
  },[navPage,activePage,activeProject,projectModal,showCmdPalette,showShortcuts,shellProtected]);

  const selectProject=(p)=>{setActiveProject(p);setNavPage("project");setActivePage("project-dashboard");};
  const deleteProject=(id)=>{
    const p=findProjectById(projects,id);
    const role=resolveRoleForProject(p);
    const next=runAuthorized(()=>removeAuthorizedProject(projects,id,role));
    if(!next)return;
    setProjects(next);
    setNavPage("projects");setActiveProject(null);
    showToast(`Project "${p?.name||"Project"}" deleted`,"delete");
  };

  // ── CSV import/export handlers for active project ──
  const csvHandlers=createCsvHandlers({
    activeProject,
    members,
    setMembers,
    updateProject,
    showToast,
    uid,
    getRole:resolveRoleForProject,
  });


  // Mobile bottom tabs (only when inside a project)
  const MOBILE_TABS=[
    {id:"project-dashboard",label:"Overview"},
    {id:"tasks",label:"Tasks"},
    {id:"gantt",label:"Gantt"},
    {id:"split",label:"Split"},
    {id:"members",label:"Members"},
  ];
  const showBottomNav=isSmall&&navPage==="project"&&!!activeProject;

  return(
    <ToastCtx.Provider value={showToast}>
    <AuthCtx.Provider value={authValue}>
    <ProjectModalCtx.Provider value={setProjectModal}>
    <ThemeCtx.Provider value={th}>
    <div style={{fontFamily:"'Inter',sans-serif",background:th.rootBg,width:"100%",height:"100vh",display:"flex",flexDirection:"column",overflow:"hidden",transition:"background .25s"}}>
      <G th={th}/>

      {authStatus==="loading"?(
        <div data-testid="auth-loading" style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",color:th.textMuted,fontSize:14}}>
          Loading session…
        </div>
      ):!shellProtected?(
        <AuthGate onSuccess={handleAuthSuccess}/>
      ):(
      <>
      <div data-zoom-wrapper="1" style={{display:"flex",flex:1,overflow:"hidden",height:"100%",zoom:isSmall?1:(zoom/100)*1.2}}>

        {/* Sidebar */}
        <Sidebar
          navPage={navPage==="project"?"projects":navPage}
          setNavPage={(p)=>{setNavPage(p);if(p!=="project")setActiveProject(null);}}
          onAddProject={()=>setShowAddProject(true)}
          navCollapsed={navCollapsed} setNavCollapsed={setNavCollapsed}
          night={night} setNight={setNight}
          zoom={zoom} setZoom={setZoom}
          iconMode={iconMode}
          onSignOut={handleSignOut}/>

        {/* Sidebar collapse/expand toggle — desktop only, fixed so unaffected by zoom */}
        {!isSmall&&(
          <button
            onClick={()=>setIconMode(v=>!v)}
            title={iconMode?"Expand sidebar":"Collapse sidebar"}
            style={{
              position:"fixed",
              left:iconMode?45:229,
              top:44,
              width:22,height:22,
              borderRadius:"50%",
              border:`1px solid ${th.border}`,
              background:th.cardBg,
              color:th.textMuted,
              cursor:"pointer",
              display:"flex",alignItems:"center",justifyContent:"center",
              zIndex:2100,
              boxShadow:"0 1px 6px rgba(0,0,0,.15)",
              transition:"left .2s cubic-bezier(.4,0,.2,1)",
            }}>
            {iconMode
              ?<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
              :<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
            }
          </button>
        )}

        {/* Main content */}
        <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden",minHeight:0,paddingBottom:showBottomNav?56:0,background:th.rootBg}}>

          {/* Mobile topbar — always visible on small screens */}
          {isSmall&&(
            <div style={{height:48,background:th.cardBg,borderBottom:`1px solid ${th.border}`,display:"flex",alignItems:"center",padding:"0 16px",gap:12,flexShrink:0,zIndex:50}}>
              <button onClick={()=>setNavCollapsed(false)}
                style={{width:36,height:36,borderRadius:8,border:`1px solid ${th.border}`,background:"none",color:th.textMuted,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
                </svg>
              </button>
              <span style={{fontWeight:700,fontSize:15,color:th.textPrimary,flex:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>
                {navPage==="project"&&activeProject?activeProject.name:navPage==="projects"?"Projects":"Dashboard"}
              </span>
            </div>
          )}

          {/* Page content */}
          <div style={{flex:1,overflow:"hidden",display:"flex",flexDirection:"column"}} className="fade-in">
            {navPage==="dashboard"&&(
              <DashboardView projects={projects} members={members}
                onSelectProject={selectProject} onAddProject={()=>setShowAddProject(true)}
                onViewAllProjects={()=>setNavPage("projects")}/>
            )}
            {navPage==="projects"&&(
              <ProjectsListView projects={projects} members={members}
                onSelectProject={selectProject} onAddProject={()=>setShowAddProject(true)}
                onUpdateProject={updateProject} onUpdateMembers={setMembers}/>
            )}
            {navPage==="project"&&activeProject&&(
              <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden",background:th.rootBg}}>
                {/* Header — transparent, sits on grey background */}
                <ProjectHeader
                  project={activeProject} members={members}
                  activePage={activePage} setActivePage={setActivePage}
                  onBack={()=>{setNavPage("projects");setActiveProject(null);}}
                  onEdit={()=>setEditProjectData(activeProject)}
                  onDelete={()=>deleteProject(activeProject.id)}
                  onAddTask={()=>setShowAddTask(true)}
                  csvHandlers={{
                    importTasks:(e)=>csvHandlers.importCsv(activeProject,e,"tasks"),
                    exportTasks:()=>csvHandlers.exportTasks(activeProject),
                    templateTasks:csvHandlers.templateTasks,
                    importMembers:(e)=>csvHandlers.importCsv(activeProject,e,"members"),
                    exportMembers:()=>csvHandlers.exportMembers(activeProject),
                    templateMembers:csvHandlers.templateMembers,
                    importHolidays:(e)=>csvHandlers.importHolidays(activeProject,e),
                    exportHolidays:()=>csvHandlers.exportHolidays(activeProject),
                    templateHolidays:csvHandlers.templateHolidays,
                  }}
/>
                {/* White content card with padding on all sides */}
                <div style={{flex:1,overflow:"hidden",padding:isSmall?0:"16px 16px 16px"}} className="fade-in">
                  <div style={{height:"100%",background:th.cardBg,borderRadius:isSmall?0:12,border:isSmall?"none":`1px solid ${th.border}`,overflow:"hidden",display:"flex",flexDirection:"column"}}>
                    {activePage==="project-dashboard"&&<ProjectDashboardView project={activeProject} members={members}
                      onNavigateTasks={(filter)=>{setTaskFilter(filter);setActivePage("tasks");}}
                      onAddTask={()=>setShowAddTask(true)}
                      onGoToMembers={()=>setActivePage("members")}
                      onGoToGantt={()=>setActivePage("gantt")}
                      />}
                    {activePage==="tasks"&&(
                      <TaskFilterCtx.Provider value={taskFilter}>
                        <TaskListView project={activeProject} members={members} onUpdateProject={updateProject}
                          csvHandlers={{importTasks:(e)=>csvHandlers.importCsv(activeProject,e,"tasks"),exportTasks:()=>csvHandlers.exportTasks(activeProject),templateTasks:csvHandlers.templateTasks}}/>
                      </TaskFilterCtx.Provider>
                    )}
                    {activePage==="split"&&<SplitView project={activeProject} members={members} onUpdateProject={updateProject}/>}
                    {activePage==="gantt"&&<GanttView project={activeProject} members={members} onUpdateProject={updateProject}/>}
                    {activePage==="members"&&<MembersView project={activeProject} members={members} setMembers={setMembers} onUpdateProject={updateProject}
                      csvHandlers={{importMembers:(e)=>csvHandlers.importCsv(activeProject,e,"members"),exportMembers:()=>csvHandlers.exportMembers(activeProject),templateMembers:csvHandlers.templateMembers}}/>}
                    {activePage==="groups"&&<ManageGroupsInline project={activeProject} onUpdateProject={updateProject}/>}
                    {activePage==="types"&&<ManageTypesInline project={activeProject} onUpdateProject={updateProject}/>}
                    {activePage==="holidays"&&<ManageHolidaysInline project={activeProject} onUpdateProject={updateProject} members={members}/>}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Project-level modal (rendered outside zoom wrapper for correct positioning) */}
      {projectModal&&(typeof projectModal==="function"?projectModal():(
        <TaskModal
          key={projectModal.m?.task?.id||"new"}
          task={projectModal.m?.mode==="edit"?projectModal.m.task:null}
          parentType={projectModal.m?.parentType||null}
          members={projectModal.members}
          groups={projectModal.groups}
          taskTypes={projectModal.taskTypes}
          typeMeta={projectModal.typeMeta}
          project={projectModal.project}
          allTasks={collectAll(projects.find(p=>p.id===projectModal.project?.id)?.tasks||[])}
          onSave={(form)=>{
            const {m,project:proj,groups:grps,onSave}=projectModal;
            const freshProj=findProjectById(projects,proj.id)||proj;
            const role=resolveRoleForProject(freshProj);
            const next=runAuthorized(()=>saveTaskToProject({project:freshProj,form,modal:m,parentId:m?.parentId,groups:grps,role}));
            if(!next)return;
            updateProject(next);
            showToast(m?.mode==="edit"?`Task "${form.name}" updated`:`Task "${form.name}" created`,"success");
            onSave&&onSave(form);
          }}
          onDelete={(id)=>{
            const {project:proj,onDelete}=projectModal;
            const freshProj=findProjectById(projects,proj.id)||proj;
            const role=resolveRoleForProject(freshProj);
            const next=runAuthorized(()=>deleteTaskFromProject(freshProj,id,role));
            if(!next)return;
            updateProject(next);
            showToast("Task deleted","delete");
            onDelete&&onDelete(id);
          }}
          onClose={()=>projectModal.onClose&&projectModal.onClose()}
          defaultGroup={projectModal.m?.defaultGroup}
        />
      ))}

      {/* Mobile bottom nav */}
      {showBottomNav&&(
        <div style={{position:"fixed",bottom:0,left:0,right:0,height:56,background:th.cardBg,borderTop:`1px solid ${th.border}`,display:"flex",alignItems:"stretch",justifyContent:"space-around",zIndex:100}}>
          {MOBILE_TABS.map(v=>{
            const act=activePage===v.id;
            const icon=TAB_ICONS[v.id];
            return(
              <button key={v.id} onClick={()=>setActivePage(v.id)}
                style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:3,background:"none",border:"none",cursor:"pointer",color:act?th.accent:th.textMuted,borderTop:act?`2px solid ${th.accent}`:"2px solid transparent",transition:"color .15s"}}>
                <span style={{display:"flex",alignItems:"center",justifyContent:"center",width:22,height:22}}>
                  {icon&&React.cloneElement(icon,{width:18,height:18})}
                </span>
                <span style={{fontSize:9,fontWeight:act?700:500,letterSpacing:"0.01em"}}>{v.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {showAddProject&&<AddProjectModal onSave={addProject} onClose={()=>setShowAddProject(false)}/>}
      {editProjectData&&<AddProjectModal existing={editProjectData} onSave={(updated)=>{updateProject(updated);setEditProjectData(null);showToast(`Project "${updated.name}" saved`,"success");}} onClose={()=>setEditProjectData(null)}/>}
      {activeProject&&showManageGroups&&<ManageGroupsModal project={activeProject} onUpdateProject={updateProject} onClose={()=>setShowManageGroups(false)}/>}
      {activeProject&&showManageTypes&&<ManageTypesModal project={activeProject} onUpdateProject={updateProject} onClose={()=>setShowManageTypes(false)}/>}
      {activeProject&&showAddTask&&(
        <TaskModal
          task={null} parentType={null}
          members={members}
          groups={activeProject.groups||["General"]}
          taskTypes={activeProject.taskTypes||TASK_TYPES}
          typeMeta={activeProject.typeMeta||TYPE_META}
          project={activeProject}
          allTasks={collectAll(activeProject.tasks||[])}
          onSave={(form)=>{
            const freshProj=findProjectById(projects,activeProject.id)||activeProject;
            const role=resolveRoleForProject(freshProj);
            const next=runAuthorized(()=>saveTaskToProject({project:freshProj,form,modal:null,groups:freshProj.groups||["General"],role}));
            if(!next)return;
            updateProject(next);
            showToast(`Task "${form.name}" created`,"success");
            setShowAddTask(false);
          }}
          onDelete={()=>{}}
          onClose={()=>setShowAddTask(false)}
        />
      )}
    {showCmdPalette&&(
      <CommandPalette
        projects={projects}
        activeProject={activeProject} navPage={navPage}
        onClose={()=>setShowCmdPalette(false)}
        onSelectProject={(p,page)=>{
          if(p){selectProject(p);}
          else if(page==="dashboard"){setNavPage("dashboard");setActiveProject(null);}
          else if(page==="projects"){setNavPage("projects");setActiveProject(null);}
        }}
        onAddProject={()=>setShowAddProject(true)}
        onAddTask={()=>activeProject&&setShowAddTask(true)}
      />
    )}
    {showShortcuts&&<ShortcutsHelp onClose={()=>setShowShortcuts(false)}/>}
    {!isSmall&&!projectModal&&(
      <button onClick={()=>setShowShortcuts(v=>!v)}
        title="Keyboard shortcuts (?)"
        style={{position:"fixed",bottom:20,right:20,zIndex:9000,
          width:32,height:32,borderRadius:"50%",
          border:`1px solid ${th.border}`,
          background:th.cardBg,color:th.textMuted,
          cursor:"pointer",fontSize:14,fontWeight:700,
          display:"flex",alignItems:"center",justifyContent:"center",
          boxShadow:"0 2px 8px rgba(0,0,0,.12)",
          transition:"all .15s"}}>?</button>
    )}
      </>
      )}
      <ToastContainer toasts={toasts}/>
    </div>
    </ThemeCtx.Provider>
    </ProjectModalCtx.Provider>
    </AuthCtx.Provider>
    </ToastCtx.Provider>
  );
}

// ─── INLINE GROUP/TYPE VIEWS (for tab routing) ────────────────────────────────
// ─── MANAGE HOLIDAYS INLINE ───────────────────────────────────────────────────
