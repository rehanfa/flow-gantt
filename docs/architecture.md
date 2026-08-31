# Architecture

## Purpose
Describe the current and target technical architecture, boundaries, and module ownership.

## Current State
- UI, state, domain helpers, and utility logic still center on `gantt-app.jsx`, but primary page views and the gantt stack now live under `src/features/views`.
- Root entrypoint is `main.jsx`, which currently imports `gantt-app.jsx` directly.
- Context providers (theme, toast, modal/filter helpers) are colocated in the monolith file.
- Task operations now flow through extracted domain services, while auth uses a dedicated local/remote adapter seam.
- General project/task data still runs from local in-memory state; only auth now has a frontend transport-ready client boundary.

## Target State (Milestone A)
- `app/` shell with providers and routing/navigation composition.
- `features/` modules (tasks, gantt, members, groups, types, holidays, projects).
- `components/` shared UI primitives.
- `hooks/` shared hooks and context adapters.
- `domain/` pure business logic (task normalization, date math, permissions).
- `services/` API client + repositories (with local adapter during transition).
- `docs/` living documentation updated each stage.

## Skeleton Created In A1
```text
src/
  app/
  components/
  domain/
  features/
  hooks/
  services/
```

This skeleton is intentionally non-invasive: runtime code still uses the existing root-level entrypoint and monolith file until later Milestone A stages extract logic safely.

## Modules Extracted In A2
```text
src/
  app/
    theme/theme.js
  domain/
    constants/
      taskConstants.js
      holidayConstants.js
      csvTemplates.js
    utils/
      dateUtils.js
      taskTree.js
      seedFactories.js
```

`gantt-app.jsx` imports theme objects, static constants, and pure utility helpers from these modules; remaining monolith code is modals, chrome, tab routing, and orchestration not yet moved in A5.

## Modules Extracted In A3
```text
src/
  components/
    feedback/
      EmptyState.jsx
    form/
      Field.jsx
    overlay/
      Modal.jsx
      ModalHeader.jsx
      TaskPanel.jsx
    primitives/
      Avatar.jsx
      Badge.jsx
      Dot.jsx
      TypePill.jsx
```

These shared UI components are now imported into `gantt-app.jsx`. Theme and breakpoint state still live in the monolith and are passed into shell-style components as props to avoid moving hooks/contexts in A3.

## Modules Extracted In A4
```text
src/
  hooks/
    contexts.js
    useBreakpoint.js
```

`useBreakpoint` and shared context exports (`ThemeCtx`, `ToastCtx`, `ProjectModalCtx`, `TaskFilterCtx`) are now owned by `src/hooks`. `gantt-app.jsx` keeps the same provider wiring in `App`, but imports hooks/contexts from `src/hooks` instead of defining them inline.

## Modules Extracted In A5
```text
src/
  features/
    views/
      viewStyles.js
      gantt/
        ganttTimelineConstants.js
        AssigneeFilterButton.jsx
        GanttPanel.jsx
        GanttView.jsx
        SplitTaskPanel.jsx
        SplitView.jsx
      members/
        CollaboratorsPanel.jsx
        MemberModal.jsx
        MembersView.jsx
      projects/
        ProjectCard.jsx
        DashboardView.jsx
        ProjectsListView.jsx
        ProjectDashboardView.jsx
      task-list/
        FilterPill.jsx
        TaskListView.jsx
```

`gantt-app.jsx` composes these views via imports and still owns CSV helpers, `ProjectHeader`, inline group/type/holiday tabs, command palette, and other shell modals until a later stage.

## Modules Extracted In A6
```text
src/
  features/
    modals/
      ProjectTaskModals.jsx
    views/
      settings/
        ManageInlineViews.jsx
```

The settings and modal management surfaces are now imported from feature files, and the temporary in-file `Legacy*` fallback implementations have now been removed from `gantt-app.jsx` after stabilization.

## Modules Extracted In A8
```text
src/
  domain/
    repositories/
      memberRepository.js
      projectRepository.js
    seeds/
      demoSeeds.js
    services/
      csvImportService.js
      ganttService.js
      holidayService.js
      memberService.js
      projectService.js
      projectSettingsService.js
      taskService.js
```

The current A8 slices move demo members/projects/task seed definitions out of `gantt-app.jsx` and introduce pure in-memory repository/service modules for project list updates, project create/edit shaping, task save/delete/reorder flows, CSV member/task/holiday imports, holiday patching, project settings mutations (groups/types), member/team and leave updates, and gantt working-day calculations. App state ownership, props, and runtime behavior remain unchanged; UI code now calls explicit domain-layer interfaces instead of duplicating these manipulations inline.

## Modules Added In B1
```text
src/
  domain/
    services/
      authService.js
  services/
    auth/
      createAuthClient.js
      createConfiguredAuthService.js
      createLocalAuthAdapter.js
      createRemoteAuthAdapter.js
```

`authService.js` defines the session normalization and lifecycle contract, including expiry/refresh evaluation. `src/services/auth` isolates transport details behind a local adapter (default, behavior-safe for current app state) and a remote Spring-ready adapter built on a small fetch client. In B1 the seam existed without shell UI; B2 wires bootstrap into `App`.

## Modules Added In B2
```text
src/
  features/
    auth/
      AuthModal.jsx
      mapAuthError.js
  hooks/
    contexts.js   # AuthCtx / useAuth
```

`App` instantiates `createConfiguredAuthService`, bootstraps via `getSession()`, and exposes `{ session, status, authService, setSession, refreshSessionState, signOut }` through `AuthCtx`. After B3, anonymous users only see `AuthGate`; authenticated users get the existing shell with account + Sign Out chrome. Shell navigation (`navPage` / `activePage` / `projectId`) is guarded without `react-router`. Return-to snapshots live in `sessionStorage`; the local auth adapter also persists sessions there for reload restore.

After B4, mutating domain services assert ProjectRole capabilities (`rbacPolicy` / `assertCapability`). The shell resolves role via `resolveProjectRole({ session, project })` (memberships → session roles → viewer) and passes `role` into service calls; `AuthorizationError` is toasted at the shell/view boundary. After B5, views also present capabilities via `useCapabilities` / `can` using a hybrid hide/disable rule (**DEC-026**); UI checks are presentation-only. After B6, `membershipService` owns invite / `updateRole` / remove / transfer with a last-owner invariant; `runAuthorized` also surfaces `MembershipError` to toasts.

## Modules Added In B3
```text
src/
  features/
    auth/
      AuthGate.jsx
      AuthForm.jsx
      authGuard.js
      shellLocation.js
```

## Modules Added In B4
```text
src/
  domain/
    policy/
      rbacPolicy.js
      resolveProjectRole.js
  features/
    auth/
      useProjectRole.js
      runAuthorized.js
```

## Modules Added In B5
```text
src/
  features/
    auth/
      useCapabilities.js
      capabilityUi.js
      permissionDeniedTitle.js
```

## Modules Added In B6
```text
src/
  domain/
    repositories/
      membershipRepository.js
    services/
      membershipService.js
  features/
    views/
      members/
        CollaboratorsPanel.jsx
```

## Architecture Rules
- Keep business logic in pure domain/service layers when possible.
- Keep components focused on rendering and interaction orchestration.
- Avoid direct API/transport logic in view components.
- Keep interfaces stable and explicit between layers.
- Treat domain `assertCapability` as the authorization source of truth; do not rely on UI-only checks.

## Risks
- Regressions during large file extraction.
- Hidden coupling between component state and helper functions.
- Duplicate logic if extraction is done without clear ownership.

## Known limitations / parked
- **Gantt Day/Week anchor:** `GanttPanel` starts Day at the first of the month containing the earliest task (`dayViewStartDay`) and Week at that task’s Monday (`weekViewStartDay`). `ZOOM_CONFIG` uses 365 day blocks / 53 week blocks so a typical year-long project shows a full year. **Today** scrolls only when the today offset is within `timelineW`; otherwise the control is disabled. Projects with first tasks older than ~a year can still leave today off-grid. Product decision deferred: keep first-task anchoring vs a **rolling window** around today — see Open Decisions in `docs/decision-log.md` and Parked follow-ups in `docs/roadmap-and-phases.md`.

## Stage Updates
### Stage Update - A1
- Changes: Captured current monolith architecture, documented the root entrypoint, and created a tracked `src/` skeleton for future extraction.
- Why: Provide a refactor blueprint for A2-A4 without changing runtime behavior.
- Impact: Future stages can move code into prepared module boundaries incrementally instead of inventing structure ad hoc.
- Follow-ups: A2 should begin populating `src/` with constants and pure utility modules.

### Stage Update - A2
- Changes: Extracted theme definitions, task/holiday/static constants, CSV templates, date helpers, task tree helpers, and seed factory helpers into `src/app/theme` and `src/domain`.
- Why: Reduce monolith size and begin moving pure logic into stable module boundaries without touching React rendering logic.
- Impact: `gantt-app.jsx` now depends on explicit imports for reusable pure logic, making later component/hook extraction safer.
- Follow-ups: A3 should focus on shared presentational components only, leaving provider and page composition untouched.

### Stage Update - A3
- Changes: Extracted shared UI primitives and modal shell components into `src/components`, including `Avatar`, `TypePill`, `EmptyState`, `Modal`, `TaskPanel`, `ModalHeader`, and `Field`.
- Why: Reduce monolith size further while keeping rendering behavior stable and avoiding context/hook migration too early.
- Impact: `gantt-app.jsx` now delegates a significant shared presentation layer to reusable component modules.
- Follow-ups: A4 should extract reusable hooks/contexts next, then progressively reduce prop plumbing introduced in A3 where appropriate.

### Stage Update - A4
- Changes: Extracted `useBreakpoint` plus theme/toast/project-modal/task-filter contexts and hook adapters into `src/hooks`.
- Why: Continue modularizing shared runtime wiring without changing feature behavior or provider structure.
- Impact: Context and viewport logic now have reusable module boundaries and can be imported by future feature modules.
- Follow-ups: A5 can focus on page/feature extraction with shared hook/context contracts already centralized.

### Stage Update - A5
- Changes: Extracted page-level views and gantt split internals into `src/features/views` with shared `viewStyles` (`mkIS`/`mkSS`) and gantt timeline constants; wired `gantt-app.jsx` via default imports.
- Why: Create clear feature folders while preserving props, context usage, and behavior.
- Impact: Monolith is smaller and review boundaries align with navigation tabs; shell and modals remain in `gantt-app.jsx` for A6.
- Follow-ups: A6 should remove dead code (unused `CsvMenu`, `ganttScrollMemory` if still unused), consolidate lint noise, and continue peeling non-view components.

### Stage Update - A6
- Changes: Extracted `TaskModal`, `AddProjectModal`, `ManageGroupsModal`, `ManageTypesModal`, `ManageGroupsInline`, `ManageTypesInline`, and `ManageHolidaysInline` into dedicated feature files and rewired `gantt-app.jsx` to consume those imports.
- Why: Continue decomposition of modal and management concerns without changing state flow, props, or runtime behavior.
- Impact: Feature ownership is clearer for project/task settings; `gantt-app.jsx` now acts more as orchestration shell.
- Follow-ups: Remove `Legacy*` modal/management copies after one stabilization stage and trim lint-warning noise in the shell.

### Stage Update - A7.5
- Changes: Removed remaining legacy modal/management implementations and associated dead imports/constants/helpers from `gantt-app.jsx`; shell composition now references only extracted feature modules.
- Why: Complete the deferred A7 fallback cleanup now that usage verification and staging checks confirmed no active references to `Legacy*` paths.
- Impact: Architecture ownership is cleaner (feature modules are the single source of modal/settings behavior), and lint warning surface for the shell dropped to zero.
- Follow-ups: Continue A8 by reducing remaining monolith orchestration concerns (for example CSV/helper wiring and shell-only utilities) with the same behavior-parity guardrails.

### Stage Update - A7.75
- Changes: Extracted CSV shell orchestration from `gantt-app.jsx` into `src/app/shell/createCsvHandlers.js` (CSV parse/import/export/template handlers and CSV serialization/download helpers), then rewired existing consumers to call the injected shell handlers.
- Why: Reduce orchestration density in the monolith with a low-risk, single-concern extraction before service/repository boundaries.
- Impact: Runtime behavior and UI contracts remain unchanged while CSV ownership now has an explicit shell module boundary under `src/app/shell`.
- Follow-ups: In A8, continue with service/repository seams (tasks/members/holidays data operations) without altering current frontend/backend contracts.

### Stage Update - A8
- Changes: Extracted demo seed members/projects/tasks into `src/domain/seeds/demoSeeds.js`, then added `projectRepository`, `memberRepository`, `taskService`, `holidayService`, `ganttService`, `projectSettingsService`, `csvImportService`, `memberService`, and `projectService`; rewired task/member/holiday/settings/CSV/project-form callers to use those pure interfaces, including moving holiday CSV import parsing/merge into `holidayService`; fixed a `TaskListView` hook-order regression uncovered during A8 runtime smoke validation; and completed focused browser smoke for CSV imports, member add/edit/remove, task create/delete, and group-management rendering parity.
- Why: Introduce A8 service/repository boundaries incrementally while preserving the existing React state flow, and use each smoke batch to catch behavior drift before the next slice lands.
- Impact: The monolith and feature views no longer own several duplicated mutation paths directly; project create/edit shaping, task save/delete/reorder, CSV task/member/holiday imports, holiday saves/import merges, group/type settings updates, member/team/leave updates, gantt working-day counting, and project list updates now have explicit domain ownership.
- Follow-ups: A8 boundary work is functionally complete; move to the next planned stage unless later review finds a specific seam still worth extracting.

### Stage Update - B1
- Changes: Added `authService.js` for session DTO normalization plus expiry/refresh semantics, added local and remote auth adapters with a small fetch-based auth client under `src/services/auth`, and wired app bootstrap/sign-out to that seam without changing the existing project/task UX.
- Why: Milestone B needs a stable auth integration boundary before signup/login UI, protected routing, or backend session enforcement can be layered on top.
- Impact: Frontend auth calls can now target either stubbed local behavior or Spring endpoints behind the same contract, while the rest of the app remains behavior-stable on local seed data.
- Follow-ups: B2 should build the actual signup/login/Google UX on top of this seam and validate happy-path session bootstrap against the remote adapter.

### Stage Update - B2
- Changes: Connected `createConfiguredAuthService` to `App` via `AuthCtx`, added `AuthModal` plus sidebar Sign In / account / Sign Out chrome, and centralized auth UI error mapping in `mapAuthError` (including `Retry-After` / `requestId` for `429`).
- Why: Make B1’s seam usable for happy-path signup/login/Google/logout without introducing hard route protection yet.
- Impact: Shell session state is available for B3 guards; anonymous demo flows remain open by design (**DEC-023**).
- Follow-ups: B3 should add protected-route behavior and return-to redirects on the same AuthCtx contract.

### Stage Update - B3
- Changes: Added shell auth gate (`AuthGate` / `AuthForm`), `authGuard` + `shellLocation` helpers, local-adapter session persistence, return-to restore on authenticated boot, and logout clearance of protected shell state.
- Why: Enforce authenticated-only access while keeping navigation model aligned with existing in-memory shell state (**DEC-024**).
- Impact: Product chrome is unreachable until sign-in; reload restore works in local mode without a backend.
- Follow-ups: B4 should introduce RBAC capability checks inside the already-protected shell.

### Stage Update - B4
- Changes: Added domain RBAC policy (`rbacPolicy`, `resolveProjectRole`), asserted capabilities on mutating domain services, wired shell/views to pass resolved `role` and toast `AuthorizationError`, and seeded `project.memberships` on demo projects.
- Why: Enforce collaboration roles inside the protected shell without trusting UI (**DEC-025**).
- Impact: Unauthorized writes fail at the service boundary; B5 can hide/disable against the same capability names.
- Follow-ups: B5 UI capability chrome; B6 invite/role-update membership mutations.

### Stage Update - B5
- Changes: Added `useCapabilities` / `guardedProps` / permission tooltip helpers and wired hybrid hide/disable chrome across shell, task surfaces, members, settings, and CSV menus (**DEC-026**).
- Why: Align visible affordances with the B4 matrix without treating UI as authoritative.
- Impact: Viewers/editors get consistent presentation; services remain the write gate.
- Follow-ups: B6 invite/role-update membership mutations.

### Stage Update - B6
- Changes: Added `membershipService` (`inviteUser`, `updateRole`, `removeMembership`, `transferOwnership`) with last-owner and validation errors; seeded new-project creator memberships; added Members Access UI (`CollaboratorsPanel`).
- Why: Close Milestone B collaboration mutations on the same ProjectRole / `MEMBER_MANAGE` boundary.
- Impact: Owners can invite and change access locally; editors/viewers see a read-only Access list; Spring can later map the same function names.
- Follow-ups: Remote membership endpoints and email delivery when the backend lands; Milestone C plan entitlements.

### Stage Update - Gantt timeline parked item
- Changes: Documented Day/Week first-task timeline anchoring vs deferred rolling-window option under Known limitations / parked.
- Why: Preserve the product decision for a later planning pass after the full-year + guarded Today fix.
- Impact: Implementers can find current behavior and the open choice without re-deriving from `GanttPanel`.
- Follow-ups: Implement only after Open Decisions entry is resolved.
