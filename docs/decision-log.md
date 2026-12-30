# Decision Log

## Purpose
Record major technical/product decisions with rationale and consequences.

## Format
- **ID**: DEC-###  
- **Date**: YYYY-MM-DD  
- **Decision**: What was decided  
- **Rationale**: Why  
- **Consequences**: Trade-offs and follow-ups

## Decisions

### DEC-001
- Date: 2026-04-03
- Decision: Use stage-based delivery with living docs in `docs/` updated every implementation step.
- Rationale: Reduce prompt rewriting, avoid drift, preserve cross-stage context.
- Consequences: Every stage PR must include documentation updates.

### DEC-002
- Date: 2026-04-03
- Decision: Prioritize modular refactor and backend-ready architecture before auth/billing.
- Rationale: Avoid implementing high-risk features on unstable monolith structure.
- Consequences: Milestone A must complete before major B/C implementation.

### DEC-003
- Date: 2026-04-03
- Decision: Support multi-domain production hosting via Nginx virtual hosts and separate backend ports.
- Rationale: Demo and main app run on same server with distinct domains.
- Consequences: Keep domain mappings explicit in deployment docs/config examples.

### DEC-004
- Date: 2026-04-03
- Decision: Create a tracked `src/` module skeleton in A1 while keeping `main.jsx` -> `gantt-app.jsx` runtime wiring unchanged.
- Rationale: Establish target structure early without introducing behavior risk during the first refactor stage.
- Consequences: Later Milestone A stages should migrate code into `src/` incrementally rather than rewiring the app all at once.

### DEC-005
- Date: 2026-04-03
- Decision: In A2, extract only pure constants/templates/helpers and avoid moving React components, hooks, contexts, or page-level logic.
- Rationale: Pure modules have low coupling and can be moved safely while preserving behavior.
- Consequences: The monolith still owns rendering and interaction orchestration until later stages, but now depends on explicit domain/theme imports.

### DEC-006
- Date: 2026-04-03
- Decision: In A3, extract shared UI primitives and shell components first, but keep theme/breakpoint hooks in the monolith and pass required values via props.
- Rationale: This preserves A3's narrow scope and avoids mixing component extraction with hook/context migration.
- Consequences: Some prop plumbing is temporary and should be reduced in A4 once shared hooks/contexts are extracted cleanly.

### DEC-007
- Date: 2026-04-03
- Decision: In A4, extract only shared hook/context modules (`useBreakpoint`, theme/toast/project-modal/task-filter contexts) while preserving `App` provider wiring.
- Rationale: Keep scope narrow and behavior-stable while moving cross-cutting runtime contracts into reusable modules.
- Consequences: Feature/page extraction in A5 can depend on centralized hooks/contexts without reworking provider ownership.

### DEC-008
- Date: 2026-04-03
- Decision: In A5, extract page-level views and closely coupled gantt split internals into `src/features/views` by feature folder, keeping `main.jsx` → `gantt-app.jsx` entry and all view props/callbacks identical.
- Rationale: Improve modularity and reviewability without a risky routing or state redesign.
- Consequences: Shared input style helpers (`mkIS`/`mkSS`) moved to `viewStyles.js`; monolith still owns shell/modals and unused `CsvMenu` until A6.

### DEC-009
- Date: 2026-04-03
- Decision: In A6, extract modal and inline management features into dedicated modules but keep legacy in-file copies as temporary fallbacks (`Legacy*`) for one stabilization stage.
- Rationale: Preserve behavior while reducing integration risk during a large move of deeply-coupled UI/state code.
- Consequences: Follow-up cleanup is required in A7 to delete legacy copies and reduce lint warning noise in `gantt-app.jsx`.

### DEC-010
- Date: 2026-04-03
- Decision: In A7, prioritize proven dead-code and lint-surface cleanup first, while deferring full `Legacy*` implementation removal if static evidence is insufficient to guarantee no behavioral drift in the same pass.
- Rationale: Keep the stage behavior-safe by removing only clearly-unused code and tracking uncertain removals explicitly.
- Consequences: Legacy fallback blocks remain isolated as the final warning cluster and require a follow-up removal pass with targeted smoke validation.

### DEC-011
- Date: 2026-04-03
- Decision: In A7.5, remove the remaining `Legacy*` modal/management implementations from `gantt-app.jsx` after confirming no runtime references and keeping feature-module paths as the sole implementation.
- Rationale: The fallback period completed, static usage checks showed no active consumers, and retaining duplicate code was the primary source of shell warning noise and maintenance risk.
- Consequences: `gantt-app.jsx` now has a single implementation path for task/project/group/type/holiday management; smoke validation remains required to confirm behavior parity for create/edit/delete and normalization flows.

### DEC-012
- Date: 2026-04-03
- Decision: In A7.75, extract only CSV shell orchestration into `src/app/shell/createCsvHandlers.js` using dependency injection from `App`, while keeping command palette and other shell concerns in place for later slices.
- Rationale: CSV import/export/template logic is cohesive and high-volume in `gantt-app.jsx`, making it a low-risk single-concern extraction that preserves current data flow and callback contracts.
- Consequences: Monolith orchestration is reduced without introducing service/repository boundaries early; additional shell slices remain deferred to A8 and later.

### DEC-013
- Date: 2026-04-03
- Decision: In the first A8 slice, extract demo seed members/projects/tasks into `src/domain/seeds/demoSeeds.js` while keeping `App` state initialization and all existing project/member data shapes unchanged.
- Rationale: Seed/demo data is a cohesive monolith segment that can move safely without changing runtime contracts, and project-specific settings (`groups`, `taskTypes`, `typeMeta`) belong with project seeds rather than new global constants.
- Consequences: `gantt-app.jsx` is smaller and reviewability improves, but broader repository/service boundaries are still pending for later A8 slices.

### DEC-014
- Date: 2026-04-03
- Decision: Introduce the first A8 repository/service seam as pure in-memory modules (`projectRepository`, `memberRepository`, `taskService`, `holidayService`, `ganttService`) while keeping React state ownership in `App` and preserving existing props/callbacks.
- Rationale: This creates stable domain interfaces for duplicated mutation logic without mixing the boundary change with a persistence or state-management rewrite.
- Consequences: UI callers become thinner and less repetitive, but some operations remain only partially migrated and should move to the same interfaces in later A8 slices.

### DEC-015
- Date: 2026-04-03
- Decision: Move project settings mutations (`groups`, `taskTypes`, `typeMeta`, and task reassignment during settings changes) into a dedicated pure `projectSettingsService`, while intentionally preserving the current behavioral differences between modal and inline settings flows.
- Rationale: Group/type updates were still duplicated across multiple UI surfaces, but collapsing the modal and inline UX behaviors into one interaction model would expand scope beyond the A8 boundary work.
- Consequences: Settings mutation logic is now centralized and easier to extend, while any UX harmonization between inline and modal settings remains an explicit later decision rather than an accidental side effect of this extraction.

### DEC-016
- Date: 2026-04-03
- Decision: Move CSV member/task import merge logic into a dedicated pure `csvImportService`, while keeping `createCsvHandlers.js` as the shell adapter for file reading, toasts, and state dispatch.
- Rationale: CSV import was still one of the largest remaining places where the shell directly owned domain merge behavior, and extracting it creates another stable seam without changing UI entrypoints.
- Consequences: Task/member import rules now live beside other domain services and are easier to reuse or test later, but file parsing and browser file-input orchestration remain in the shell for now.

### DEC-017
- Date: 2026-04-03
- Decision: Move remaining member-view orchestration for saving members and adding/removing leaves into a dedicated pure `memberService`, while keeping `MembersView` responsible only for interaction state and toast timing.
- Rationale: `MembersView` still composed multiple repository calls inline, which made the last member-specific mutations inconsistent with the rest of the A8 service-boundary direction.
- Consequences: Member and leave update flows now have a clearer domain-level seam, while broader member-detail UI behavior and selection state remain unchanged and still live in the feature view.

### DEC-018
- Date: 2026-04-03
- Decision: Move project create/edit form normalization and payload construction into a dedicated pure `projectService`, while keeping `AddProjectModal` responsible only for local form state and modal lifecycle.
- Rationale: Project creation/editing still assembled normalized project objects inline in the modal, which was one of the last clear domain-shaping responsibilities still living in UI code.
- Consequences: Project form defaults and saved payload construction now have explicit domain ownership, while navigation, toasts, and project list state remain in the shell.

### DEC-019
- Date: 2026-04-03
- Decision: Move holiday CSV import parsing and merge orchestration fully into `holidayService`, leaving `createCsvHandlers.js` responsible only for file reading, toast reporting, and dispatching the returned project patch.
- Rationale: Holiday import still duplicated import-specific parsing and a final holiday-region patch in the shell even after earlier service extraction.
- Consequences: All holiday mutation rules now live in one service module, while browser file-input concerns remain outside the domain layer.

### DEC-020
- Date: 2026-04-05
- Decision: For the initial backend rollout, own **rate limiting** in **Kotlin Spring Boot** application middleware (servlet **`Filter`** and/or **`HandlerInterceptor`**) with tiered policies (auth, mutation, read, billing/admin-sensitive) and composite keys (`userId`, `role`, `apiKey`, endpoint pattern, IP fallback). Defer edge/gateway limiting to a later stage; document numeric limits as **ranges** until production traffic informs fixed values.
- Rationale: Centralizes policy in one codepath that sees auth context and route classification, keeps B0 docs-only scope, and avoids coupling the first backend milestone to proxy-specific configuration.
- Consequences: Production-ready auth and billing routes require this middleware to be enabled and observable before public cutover; follow-up work may add edge limiting for defense in depth without replacing the app contract documented in `docs/api-contracts.md`.

### DEC-021
- Date: 2026-04-05
- Decision: In B1, introduce auth through a normalized `AuthService` contract plus `local` and `remote` adapters, and keep refresh/expiry semantics centralized in the frontend service layer rather than spreading them across UI components.
- Rationale: The app needs a backend-ready auth seam now, but full auth UI and route guarding are intentionally deferred to later Milestone B slices.
- Consequences: `gantt-app.jsx` can bootstrap and sign out through one interface while remaining behavior-stable; future auth UI, protected routing, and RBAC work should consume the normalized session DTO instead of raw HTTP payloads.

### DEC-022
- Date: 2026-04-25
- Decision: Run **Milestone UX** as a **parallel** documentation and implementation track (**UX-1** through **UX-5**) focused on **Tasks** list and **Split/Gantt** shells. The track does not block Milestones A–D; ordering is defined in `docs/roadmap-and-phases.md` and copy-paste prompts live in `docs/prompt-Milestone-UX.md`. Count/badge treatment should reuse shared view tokens (e.g. `taskViewTokens.js`) so **mini** vs **subtle** vs alert styling stays consistent.
- Rationale: Ship incremental UI polish without waiting for auth/billing milestones; keep scope UI-only unless a step explicitly records a domain or API change.
- Consequences: Each UX step should update roadmap status (and a short stage update when closing a step); backend and auth work proceed on their own sequence. If product-visible count or overdue rules change, record a brief DEC or amend this entry rather than silent drift.
- Follow-up (2026-08-31, UX-1–UX-5): Desktop Tasks filters are always a **Filters popover** (no always-visible pill strip). Mid-width list hides Progress and Assignee, keeping Name / Due / Status. The Tasks tab shows a **count pill** plus a **red overdue dot** (overdue count lives in `title` / `aria-label`, not a second number). Overdue definition is unchanged: `endDate` before today and status is not Done.

### DEC-023
- Date: 2026-07-28
- Decision: In B2, ship **optional** auth chrome (Sign in modal + sidebar account/Sign out) on top of the B1 `AuthService` seam, and keep the demo app usable while anonymous. Defer hard route guards, return-to redirects, and forced login walls to **B3**.
- Rationale: Separates visible auth happy paths from access-control enforcement so B2 stays reviewable and does not block local demo workflows.
- Consequences: `AuthCtx` holds session state for the shell; UI maps `401`/`403`/`429` via `mapAuthError`; Google remains an adapter entry button (no Google Identity SDK in this stage).

### DEC-024
- Date: 2026-07-29
- Decision: In B3, require authentication for the entire product shell via a full-screen `AuthGate` (no `react-router`). Persist return-to as `{ navPage, activePage, projectId }` in `sessionStorage`, and persist local-adapter sessions in `sessionStorage` so reload restore works without a backend. Logout clears return-to and resets protected shell navigation state.
- Rationale: Matches the app’s existing in-memory navigation model, avoids a new routing dependency, and ends anonymous demo access deferred by DEC-023.
- Consequences: Smoke/helpers must sign in before protected flows; remote mode continues to restore via `GET /v1/auth/session`.

### DEC-025
- Date: 2026-08-05
- Decision: Collaboration **ProjectRole** values are `owner` | `editor` | `viewer` only, enforced via domain `assertCapability` in mutating services. These are **not** the same as Member display labels (`Admin` / `Member` / `Viewer` on seed members). Role resolution prefers `project.memberships[{ userId|email, role }]`, else the first valid role on `session.user.roles`, else `viewer`. UI hide/disable is deferred to **B5**; invite/`updateRole` flows to **B6**. Capability names in `src/domain/policy/rbacPolicy.js` are the contract seed for later Spring enforcement.
- Rationale: Keeps authorization deny-by-default at the service boundary without renaming existing Member.role labels or shipping collaboration UX in the same stage.
- Consequences: Call sites must pass resolved `role`; missing membership is read-only for writes; local adapter continues defaulting signed-in users to `roles: ["owner"]` so existing owner smoke stays green.

### DEC-026
- Date: 2026-08-06
- Decision: B5 UI capability enforcement uses a **hybrid** presentation rule against the B4 capability matrix: **hide** destructive/rare denied actions (`project.delete`, `member.manage` controls, `csv.import` and import-template rows); **disable** common edit actions with a shared `You don't have permission to …` tooltip (`project.create` / `project.update`, task create/update/delete/reorder affordances including drag, `settings.manage` Save/Add/Remove controls). UI reads capabilities via `can(role, capability)` / `useCapabilities` only for presentation; domain `assertCapability` remains authoritative. Invite / `updateRole` stay **B6**; plan gating stays **Milestone C**.
- Rationale: Viewers and editors get immediate feedback without inventing a second policy layer or hiding everyday edit entry points that would make the shell feel broken.
- Consequences: Smoke covers local demo `viewer@` / `editor@ganttflow.local` against hide/disable expectations; residual shortcut paths still rely on `runAuthorized` + toast.

### DEC-027
- Date: 2026-08-31
- Decision: B6 collaboration mutations edit `project.memberships` only (not Member assignment profiles). `inviteUser` is local/in-memory (no email send) and may attach `userId` via optional `resolveUser`. `updateRole` / `removeMembership` / `transferOwnership` refuse leaving a project with zero owners. New projects seed the creating actor as `owner` when provided. `MembershipError` is a user-facing validation class toasted via `runAuthorized` alongside `AuthorizationError`.
- Rationale: Close Milestone B sharing flows on the existing membership model without merging DEC-025 role vocabularies or adding mail/backend transport.
- Consequences: Owners manage Access on the Members tab; editors/viewers see a read-only list. Remote invite delivery and HTTP membership APIs remain follow-ups.
- Follow-up (2026-08-31): Unknown local emails no longer reuse `local-user-password` / default `roles: ["owner"]`. They get a per-email id and viewer session roles; membership match ignores a userId hit when emails disagree. Known demo and `smoke.user@` owner memberships are unchanged.

## Open Decisions
- Auth token/session strategy finalization (cookie vs token storage details).
- Billing provider and webhook verification approach.
- Audit log retention policy for admin operations.
- **Gantt Day/Week timeline anchor (rolling window):** Day and Week views currently start at the month/week of the **first task** (`dayViewStartDay` / `weekViewStartDay` in `GanttPanel.jsx`), with a fixed full-year span (`ZOOM_CONFIG`: 365 days / 53 weeks). After a 2026-08 fix, Day/Week cover a full year and **Today** only scrolls when today is in range (otherwise the control is disabled). A project whose tasks began more than ~a year ago can still leave “today” outside the grid. **Deferred product choice:** keep first-task anchoring vs switch to a **rolling window** around today (and/or project date bounds). Analyze and plan before changing behavior; see also `docs/architecture.md` and `docs/roadmap-and-phases.md` parked follow-ups.

## Stage Updates
### Stage Update - A1
- Changes: Added initial architecture/process/deployment decisions and recorded the decision to introduce a non-invasive `src/` skeleton before code extraction.
- Why: Establish stable governance for future stages and clarify why A1 avoided runtime rewiring.
- Impact: Future prompts can reference decision IDs instead of restating context, especially for the staged refactor approach.
- Follow-ups: Add/change decisions whenever architecture/scope shifts.

### Stage Update - A2
- Changes: Recorded the A2 boundary decision to extract only pure modules and keep React-heavy logic in place for now.
- Why: Preserve behavior while reducing monolith size and coupling incrementally.
- Impact: Later stages can reference DEC-005 when deciding whether something is safe to move.
- Follow-ups: Revisit boundaries in A3/A4 as components and hooks are extracted.

### Stage Update - A3
- Changes: Recorded the A3 decision to extract shared UI components while deferring hook/context extraction.
- Why: Keep the stage low-risk and behavior-preserving.
- Impact: Later stages can reference DEC-006 when deciding whether remaining prop-based components should switch back to shared hooks.
- Follow-ups: Revisit prop plumbing in A4 after hook/context extraction.

### Stage Update - A4
- Changes: Added DEC-007 to formalize scope-limited hook/context extraction with unchanged provider structure.
- Why: Document constraints that protected behavior during context migration.
- Impact: Future stages have an explicit contract for where shared hook/context ownership now lives.
- Follow-ups: Revisit whether prop-plumbed shell components from A3 should consume shared hooks directly during A5/A6 cleanup.

### Stage Update - A5
- Changes: Added DEC-008 for view extraction boundaries and documented that shell composition remains in `gantt-app.jsx`.
- Why: Lock in the no-API-change constraint for the page split and record where follow-on cleanup belongs.
- Impact: A6 prompts can cite DEC-008 when removing dead code or moving remaining modals.
- Follow-ups: Decide whether `CsvMenu` should be deleted or wired; optionally adopt `eslint-plugin-react-hooks` after extraction stabilizes.

### Stage Update - A6
- Changes: Added DEC-009 to formalize extraction of modal/management features with temporary legacy fallbacks.
- Why: Keep migration risk low while preserving stage constraints (no behavior and interface changes).
- Impact: Provides explicit rationale for retained `Legacy*` code and a clear cleanup target for the next stage.
- Follow-ups: Remove `Legacy*` implementations and tighten lint hygiene during A7.

### Stage Update - A7
- Changes: Added DEC-010 and documented the A7 decision to execute only proven-safe dead-code removals plus warning cleanup in extracted view modules.
- Why: Preserve existing runtime behavior while shrinking warning noise and technical debt incrementally.
- Impact: Keeps the codebase stable while making the remaining legacy cleanup scope explicit and isolated.
- Follow-ups: Remove remaining `Legacy*` implementations from `gantt-app.jsx` in the next stage after a focused smoke pass.

### Stage Update - A7.5
- Changes: Added DEC-011 and completed the deferred removal of all remaining `Legacy*` modal/management code from `gantt-app.jsx`.
- Why: Finalize the post-extraction cleanup once fallback usage risk was reduced and static checks showed no references.
- Impact: Eliminates duplicate implementation ambiguity and clears the remaining shell warning cluster.
- Follow-ups: Carry forward with A8 shell decomposition and keep behavior-parity smoke checks in place for each extraction batch.

### Stage Update - A7.75
- Changes: Added DEC-012 and completed one shell-only extraction slice by moving CSV parse/import/export/template orchestration and helper functions into `src/app/shell/createCsvHandlers.js`.
- Why: Keep A7.75 scope constrained to one concern and preserve runtime behavior before entering service/repository decomposition in A8.
- Impact: CSV behavior remains stable while module ownership is clearer and future service boundary work has a cleaner shell surface.
- Follow-ups: Execute focused manual smoke checks for CSV task/member/holiday import-export flows and carry the next slice into A8.

#### Assumptions (A7.75)
- The canonical contracts documentation file is `docs/api-contracts.md` and no frontend/backend API contract change is required in this stage.
- CSV import/export UX and callback signatures consumed by `ProjectHeader`, `TaskListView`, and `MembersView` must remain unchanged.
- Current in-memory project/member state shape remains the source of truth for CSV operations until A8 introduces service/repository seams.
- Existing task normalization/sorting behavior is guarded by unchanged `normalizeTaskTree` paths and is out of scope for modification in this slice.
- Manual smoke for impacted CSV flows is required because there is no dedicated automated CSV E2E coverage yet.

### Stage Update - A8
- Changes: Added DEC-013 for the seed-data move, DEC-014 for the first in-memory repository/service boundary pass, DEC-015 for the project settings service slice, DEC-016 for the CSV task/member import service slice, DEC-017 for the member/leave orchestration service slice, DEC-018 for the project form shaping service slice, and DEC-019 for the holiday CSV import service cleanup.
- Why: Record the sequencing and scope constraints that shaped A8 so later slices keep extending the same boundary style without quietly broadening UX scope.
- Impact: A8 now has explicit decision coverage for task/member/holiday/project-list operations, project settings mutations, CSV import merge behavior, member/leave orchestration, and project form shaping, while keeping `App` as the source of truth for state during the transition.
- Follow-ups: Parity smoke has now been completed for the planned A8 paths; defer any backend/persistence switch until a later stage that intentionally changes the storage model.

### Stage Update - B0
- Changes: Added **DEC-020** for Spring Boot middleware ownership of rate limits, tier/key dimensions, deferred edge enforcement, and range-based limits pending measurement; aligned with the throttling contract and release gates captured in `docs/api-contracts.md`.
- Why: Record the B0 policy decision separately from interface lists so backend work can cite a single decision ID.
- Impact: Conflicts with earlier vague “edge plus middleware” wording are resolved in favor of **app-first** enforcement for the initial rollout.
- Follow-ups: Implement and test middleware in the Kotlin service; revisit DEC-020 if edge limiting is added or if key precedence rules change per deployment.

### Stage Update - B1
- Changes: Added **DEC-021** to lock the B1 auth boundary decision: normalized session DTOs, centralized refresh/expiry handling, and local/remote adapters hidden behind `AuthService`.
- Why: This stage changes architecture and API expectations even though visible auth UX is still deferred.
- Impact: Later B-stage work can extend the same seam instead of inventing new login/session contracts inside React components.
- Follow-ups: Revisit DEC-021 only if backend payload constraints force a different session DTO or if cookie-only auth changes refresh handling expectations.

### Stage Update - B2
- Changes: Added **DEC-023** locking optional auth chrome in B2 and deferring hard route guards to B3.
- Why: Record the product/UX boundary so later stages do not reinterpret B2 as incomplete gating.
- Impact: B3 can cite DEC-023 when introducing protected routes without reopening B2 scope.
- Follow-ups: Amend DEC-023 only if product decides anonymous demo access should end earlier than B3.

### Stage Update - B3
- Changes: Added **DEC-024** for shell-level auth gating without `react-router`, return-to snapshots, local session persistence, and logout clearance rules.
- Why: Document the B3 access model so B4+ RBAC builds on a known protected-shell baseline.
- Impact: Anonymous access is no longer a supported product path after bootstrap.
- Follow-ups: Revisit DEC-024 only if URL routing is introduced later or remote cookie-only auth changes restore behavior.

### Stage Update - B4
- Changes: Added **DEC-025** separating collaboration ProjectRole (`owner`/`editor`/`viewer`) from Member.role labels, locking domain `assertCapability` as the B4 source of truth, and deferring UI capability chrome to B5 and invite/role-update to B6.
- Why: Prevent conflating display roles with authorization roles and keep Spring capability names stable.
- Impact: B5/B6 and backend work can cite DEC-025 for matrix ownership and resolution order.
- Follow-ups: Amend only if ProjectRole set or capability names change.

### Stage Update - B5
- Changes: Added **DEC-026** locking the hybrid hide/disable UI rule, shared permission tooltip copy, and the presentation-vs-`assertCapability` split.
- Why: UI capability chrome must not invent a second policy or diverge from B4 capability names.
- Impact: B6 can focus on invite/role-update without revisiting presentation rules.
- Follow-ups: B6 collaboration membership mutations.

### Stage Update - B6
- Changes: Added **DEC-027** for local invite/`updateRole`/remove/transfer, last-owner invariant, creator-as-owner seeding, and `MembershipError` toast handling.
- Why: Record collaboration mutation rules so Milestone C does not reopen membership semantics.
- Impact: Access UI and domain tests share one last-owner and invite contract.
- Follow-ups: Remote membership endpoints and email delivery; Milestone C plan entitlements.

### Stage Update - Gantt timeline parked item
- Changes: Recorded an open decision for **Gantt Day/Week timeline anchoring** (first-task month/week vs rolling window around today), after Day/Week full-year spans and guarded Today scroll were fixed.
- Why: Capture the deferred product choice so it is not lost between UX and gantt bugfix work.
- Impact: Planners can find the item in Open Decisions, architecture Known limitations, and roadmap Parked follow-ups.
- Follow-ups: Analyze and schedule when ready; no implementation until a decision is locked.
