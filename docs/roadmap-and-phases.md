# Roadmap And Phases

## Purpose
Track execution order, stage status, and next actions.

## Milestones
- **Milestone A (Tech foundation):** #1 Refactor/remove unused, #2 Split monolith, #3 Backend-ready architecture.
- **Milestone B (Access control):** #4 Signup/Auth, #5 Collaboration roles *(rate limiting design baseline; implementation starts with backend work)*.
- **Milestone C (Monetization):** #6 Plan restrictions, #7 Payment integration *(rate limiting tuning by plan tier and endpoint class)*.
- **Milestone D (Operations):** #8 Admin portal *(monitoring/alerts and operational limit adjustments)*.
- **Milestone UX (parallel — Tasks & Split polish):** **UX-1** … **UX-5** — does not block Milestones A–D; incremental UI-only slices. Step prompts: [`docs/prompt-Milestone-UX.md`](prompt-Milestone-UX.md). Rationale: **DEC-022** in `docs/decision-log.md`.

## Parallel track — Milestone UX (Tasks & Split)

| Step | Focus | Acceptance (short) |
|------|--------|----------------------|
| **UX-1** | Tasks toolbar + responsive columns | Stable toolbar rhythm; desktop filters in popover; mid breakpoint hides lower-priority columns; helpful empty/filtered states. |
| **UX-2** | Split rail + divider + toolbar parity | Wider divider hit area; elastic split header/search; Gantt/Split toolbar patterns aligned (`View`, assignee `compactLabel` when narrow). |
| **UX-3** | Counts & badges | Shared pill variants (`mini` / `subtle` / default); tab Tasks title + overdue dot; Gantt tab counts aligned; inline manage counts consistent. |
| **UX-4** | Focus & keyboard | `:focus-visible` on controls; Enter/Space on task rows where appropriate; `aria-label` / names on icon-only and divider. |
| **UX-5** | Closure | Smoke tests for critical paths; `product-overview` UX bullets; roadmap stage updates; DEC tidy if rules drifted. |

### UX stage status
- UX-1: Completed (Tasks toolbar rhythm, desktop Filters popover, mid-width hide of Progress/Assignee, empty vs filtered-empty).
- UX-2: Completed (wider Split divider hit target, elastic Split search row, Gantt/Split View + compact Assignee already aligned).
- UX-3: Completed (shared count pills; Tasks overdue red dot + title; Gantt tab count; Groups manage chips).
- UX-4: Completed (`:focus-visible` rings; Enter/Space on task rows; aria-labels on Filters, divider, icon-only actions).
- UX-5: Completed (smoke for Filters + Split divider; product-overview UX bullets; DEC-022 follow-up).

### Parked follow-ups (not scheduled)
- **Gantt Day/Week rolling window:** Timeline still anchors to the first task’s month/week rather than a window around today. Full-year Day/Week spans + guarded Today scroll are in place; decide later whether to adopt a rolling window (or project-bound range). Tracked under Open Decisions in `docs/decision-log.md`.

## Suggested PR Sequence
- A1 architecture/skeleton docs
- A2 constants/utils extraction
- A3 shared UI extraction
- A4 hooks/contexts extraction
- A5 page/feature extraction
- A6 modal/management extraction
- A7 dead-code cleanup after modularization
- A7.5 legacy fallback cleanup and smoke validation
- A7.75 incremental shell decomposition (CSV/helpers/command slices)
- A8 incremental data/orchestration extraction (seed data first, then repository seams)
- B1-B6 auth and permissions
- C1-C5 plans and billing
- D1-D4 admin and hardening
- **Parallel (anytime after A5/A6):** UX-1 → UX-2 → UX-3 → UX-4 → UX-5 *(see `docs/prompt-Milestone-UX.md`)*

### Milestone B Detailed PR Sequence
- B1 auth domain contracts and adapters (AuthService interface, session model, local/remote seam).
- B2 signup/login/Google UI and session bootstrap (happy-path auth flows end-to-end against current adapters).
- B3 route and shell protection (protected routes, session restore, redirect handling, logout guardrails).
- B4 RBAC policy layer (capability matrix for owner/editor/viewer in domain/service boundaries).
- B5 UI capability enforcement (hide/disable restricted actions and enforce read-only UX consistently).
- B6 collaboration permissions hardening (invite/role update flows, regression tests, docs closure).
- B0 rate-limit baseline (docs/policy only): Spring Boot middleware ownership, tiers, keys, and throttling contract — completed in `docs/api-contracts.md` and related docs.

## Stage Status
- A1: Completed (documentation baseline created and `src/` skeleton added without runtime changes).
- A2: Completed (constants, templates, and pure utility helpers extracted into `src/`).
- A3: Completed (shared primitives and modal shell components extracted into `src/components`).
- A4: Completed (hooks/context modules extracted into `src/hooks` with provider wiring preserved in `App`).
- A5: Completed (page-level views extracted into `src/features/views` with unchanged props and behavior).
- A6: Completed (modal and inline manager surfaces extracted to feature files, behavior preserved).
- A7: Completed (dead-code cleanup pass reduced lint warning surface while keeping uncertain legacy blocks for follow-up removal).
- A7.5: Completed (remaining `Legacy*` modal/management implementations removed from `gantt-app.jsx`; lint/build gates passed).
- A7.75: Completed (CSV shell orchestration extracted into `src/app/shell/createCsvHandlers.js`; lint/build gates passed; no API contract changes).
- A8: Completed (seed data moved into `src/domain/seeds/demoSeeds.js`; repository/service seams now cover projects/tasks/members/holidays/gantt, project settings groups/types, project create/edit shaping, CSV task/member/holiday imports, and member/leave orchestration; lint/build gates stayed green and focused browser smoke passed for the targeted parity flows).
- B0: Completed (rate-limit baseline documented: Kotlin Spring Boot `Filter`/`HandlerInterceptor` ownership, endpoint tiers, limiter key dimensions, `429`/`Retry-After`/`requestId` contract, auth/billing release-gate language; no runtime or edge-gateway changes in this stage).
- B1: Completed (auth service/session contract added, local/remote adapters implemented, Spring-ready auth client scaffolded, app boot/sign-out wired to the seam without auth UI changes).
- B2: Completed (optional signup/login/Google auth modal, sidebar account chrome, AuthCtx session bootstrap, 401/403/429 error mapping, and auth smoke coverage; demo UX remains usable while anonymous).
- B3: Completed (shell-level auth gate, return-to location restore, local session persistence, logout clearance of protected state, and auth-guard smoke coverage).
- B4: Completed (domain owner/editor/viewer capability matrix, service-level `assertCapability`, role resolution + shell wiring, unit coverage; UI hide/disable deferred to B5).
- B5: Completed (hybrid UI capability enforcement via `useCapabilities` / `can`: hide delete/member-manage/CSV import; disable common edits with tooltips; editor/viewer smoke; **DEC-026**).
- B6: Completed (local invite / `updateRole` / remove / transfer, last-owner invariant, Members Access UI, creator-as-owner seeding, **DEC-027**).
- Remaining milestones: C1 onward not started.

## Dependencies
- Backend integration readiness is prerequisite for robust auth/billing wiring.
- Auth is prerequisite for roles and subscriptions.
- Roles/plans are prerequisite for admin controls.
- Backend-enforced rate limiting is required before public auth/billing endpoints are production-ready.

## Stage Updates
### Stage Update - A1
- Changes: Added milestone roadmap and PR-level sequence, then completed A1 with baseline docs plus a tracked `src/` skeleton.
- Why: Create explicit execution order and prepare the repository for safe staged extraction.
- Impact: A2 can now move constants/utilities into prepared module locations with lower structural churn.
- Follow-ups: Mark A2 in progress when first extraction PR begins.

### Stage Update - A2
- Changes: Completed the first non-React extraction pass by moving static constants, templates, and pure helpers into `src/` modules.
- Why: Shrink the monolith safely before extracting UI and context-heavy code.
- Impact: A3 can now target shared UI primitives with less surrounding noise in `gantt-app.jsx`.
- Follow-ups: Start A3 with presentational component extraction and keep runtime behavior unchanged.

### Stage Update - A3
- Changes: Completed shared UI extraction for primitives, empty states, and modal shell components.
- Why: Separate reusable presentation from page/view logic without changing behavior.
- Impact: A4 can now focus on hooks and contexts with a cleaner component layer already in place.
- Follow-ups: Start A4 with `useBreakpoint`, theme/toast/modal/filter contexts, and other reusable hook logic.

### Stage Update - A4
- Changes: Extracted `useBreakpoint` and theme/toast/project-modal/task-filter contexts/hooks into `src/hooks`.
- Why: Reduce monolith coupling while keeping the same rendering and provider behavior.
- Impact: A5 can proceed with page/feature extraction using stable shared hooks/context modules.
- Follow-ups: Start A5 with page-level decomposition and feature boundaries.

### Stage Update - A5
- Changes: Moved primary route-level views (`DashboardView`, `ProjectsListView`, `ProjectDashboardView`, `TaskListView`, `GanttView`, `SplitView`, `MembersView`) plus gantt internals (`GanttPanel`, `SplitTaskPanel`, `AssigneeFilterButton`), shared `ProjectCard`, `MemberModal`, task-list `FilterPill`, and `mkIS`/`mkSS` into `src/features/views` while `gantt-app.jsx` imports and composes them.
- Why: Establish feature-oriented file boundaries without changing APIs or runtime behavior.
- Impact: A6 can target dead code, unused helpers (for example `CsvMenu`), and further monolith shrinkage with smaller, reviewable diffs.
- Follow-ups: Begin A6 cleanup; optionally add `eslint-plugin-react-hooks` and tighten lint rules once hook comments are restored.

### Stage Update - A6
- Changes: Extracted stage-scoped modal/management features (`ManageGroupsModal/Inline`, `ManageTypesModal/Inline`, `ManageHolidaysInline`, `AddProjectModal`, `TaskModal`) into new feature modules and rewired app composition.
- Why: Reduce monolith concentration in `gantt-app.jsx` while keeping interaction contracts unchanged.
- Impact: A7 can focus on service/repository boundaries with fewer UI ownership ambiguities.
- Follow-ups: Remove temporary `Legacy*` in-file copies and decide whether `CsvMenu` is deleted or revived in a future cleanup stage.

### Stage Update - A7
- Changes: Removed stale imports/helpers from `gantt-app.jsx`, deleted unused shell helpers (`TypeSelector`, `TaskFields`, `useNavTooltip`, `CsvMenu`), and fixed unused bindings across extracted `src/features/views` modules.
- Why: Complete post-modularization dead-code cleanup without changing behavior or interfaces.
- Impact: Lint warning surface dropped from 60 to 20, with remaining warnings isolated to retained legacy fallback implementations.
- Follow-ups: Remove retained `Legacy*` in-file implementations from `gantt-app.jsx` after a dedicated smoke-validation pass.

### Stage Update - A7.5
- Changes: Deleted all remaining in-file `Legacy*` fallback implementations from `gantt-app.jsx` and removed newly-unused imports/constants/helpers.
- Why: Close the deferred cleanup loop from A7 while preserving existing feature-module behavior paths.
- Impact: Warning surface moved from the A7 20-warning baseline to 0, and shell ownership is now more explicit.
- Follow-ups: Begin A8 by further shrinking monolith orchestration responsibilities behind feature/service boundaries.

### Stage Update - A7.75
- Changes: Completed one incremental shell slice by moving CSV handler orchestration out of `gantt-app.jsx` and wiring all CSV entry points to the extracted shell module.
- Why: Apply the stage batch pattern (single concern extraction + validation) before crossing into A8 service/repository boundaries.
- Impact: `gantt-app.jsx` is slimmer and reviewability improved, while CSV UI flows still use the same props, callbacks, and behavior.
- Follow-ups: Start A8 with a first service/repository vertical slice (likely tasks first), preserving current contracts and rerunning the same lint/build/manual-smoke gates per slice.

### Stage Update - A8
- Changes: Started A8 by moving demo member/project/task seed definitions out of `gantt-app.jsx`, then added pure in-memory repository/service modules for project list updates, project create/edit shaping, task operations, member/team updates, member leave updates, holiday patching, gantt working-day calculations, project settings group/type mutations, and CSV task/member/holiday import merges; a focused runtime smoke pass also exposed and fixed a `TaskListView` hook-order bug before the stage was closed, and the final browser validation passed for CSV imports, member add/edit/remove, task create/delete, and group-management rendering parity.
- Why: Keep A8 incremental and reviewable while still making real progress on the stage goal of stable service/repository boundaries, with each slice validated before the next one starts.
- Impact: The stage now has both reduced monolith size and a broader domain-layer seam for duplicated data operations, and the targeted parity checks completed without uncovering additional boundary regressions.
- Follow-ups: Begin the next planned stage when ready; only reopen A8 if later review identifies a concrete boundary gap rather than a new product requirement.

### Stage Update - B0
- Changes: Closed the docs-only **B0** slice by recording Spring Boot middleware rate-limit ownership, tier/key policy, throttling HTTP contract, numeric limit **ranges** with follow-ups, and production readiness gates for auth/billing; updated `docs/api-contracts.md`, this roadmap, `docs/decision-log.md`, and `docs/testing-strategy.md`.
- Why: Lock a backend-implementation-ready baseline before Milestone B runtime work, without expanding scope to edge gateways or frontend changes.
- Impact: B1+ can target a single enforcement layer and consistent `429` behavior; release criteria for sensitive routes are explicit.
- Follow-ups: Implement filters/interceptors in the Kotlin service; replace documented ranges with measured limits; optionally add edge limiting in a later ops-focused stage.

### Stage Update - B1
- Changes: Completed the first runtime Milestone B slice by adding the `AuthService` seam, normalized session lifecycle rules, local and remote auth adapters, and a Spring-ready frontend auth client scaffold while keeping the existing demo project/task UX unchanged.
- Why: B2-B3 need a stable backend-ready contract before login/signup UI and route protection can be added incrementally.
- Impact: Auth integration now has a dedicated boundary similar to the A8 domain seams, reducing future churn when the backend becomes available.
- Follow-ups: Start B2 with signup/login/Google screens or shell affordances backed by the new auth seam, then validate session bootstrap against the remote adapter.

### Stage Update - B2
- Changes: Wired `createConfiguredAuthService` into `App` with `AuthCtx`, added optional Sign in / Sign up / Google modal and sidebar account chrome, mapped auth failures for `401`/`403`/`429`, and extended Playwright smoke for login, logout, and empty-submit validation.
- Why: B1 left the seam unused in the shell; B2 makes happy-path auth flows visible without locking the demo behind hard route guards.
- Impact: Session state is available to the shell for B3 guards; anonymous demo project/task UX remains usable until protection lands.
- Follow-ups: Start B3 with route/shell protection, session restore redirects, and logout guardrails on top of the same AuthCtx session model.

### Stage Update - B3
- Changes: Gated the entire product shell behind `AuthGate` after bootstrap, added centralized `authGuard` / `shellLocation` helpers, persisted local adapter sessions in `sessionStorage`, restored return-to shell locations after sign-in/reload, and cleared protected nav state on logout.
- Why: B2 left the app anonymously usable; B3 enforces authenticated-only access without introducing `react-router`.
- Impact: Unauthenticated users only see the auth gate; smoke helpers sign in before protected flows; next stage can layer RBAC on a protected shell.
- Follow-ups: Begin B4 RBAC policy/capability matrix on top of the authenticated session model.

### Stage Update - B4
- Changes: Implemented domain RBAC policy and capability matrix, enforced authorization in mutating services, wired App/views/CSV handlers to resolve ProjectRole and surface `AuthorizationError` toasts, seeded demo `memberships`, and recorded **DEC-025**.
- Why: Service-side authorization must exist before B5 can safely hide/disable UI against a trusted policy.
- Impact: Owner/editor/viewer writes are enforced at the domain boundary; next stage is B5 UI capability enforcement.
- Follow-ups: Start B5 with hide/disable/read-only UX on the same capability names; keep invite/role-update for B6.

### Stage Update - B5
- Changes: Wired hybrid UI capability chrome across shell, tasks/gantt/split/modals, members, settings, and CSV menus using B4 capability names; added `useCapabilities` / `guardedProps` helpers, editor/viewer Playwright smoke, and **DEC-026**.
- Why: Presentation must match the service matrix so viewers/editors see consistent hide/disable feedback without inventing new policies.
- Impact: Restricted actions are not offered or are disabled with tooltips; services remain the authoritative gate; next stage is B6 invite/role-update.
- Follow-ups: Start B6 collaboration permissions hardening (invite / `updateRole`).

### Stage Update - B6
- Changes: Implemented membership mutations and Members Access UI; seeded new-project owners; added unit + owner/editor/viewer smoke; recorded **DEC-027**.
- Why: Close Milestone B collaboration sharing on the existing ProjectRole model.
- Impact: Owners can invite and change access locally; last owner cannot be removed or demoted.
- Follow-ups: Start Milestone C (plan restrictions) when ready; remote invite delivery waits on backend.

### Stage Update - UX-1
- Changes: Tasks desktop filters always live in a Filters popover; unified toolbar control height; mid-width hides Progress and Assignee; distinct empty vs filtered-empty states.
- Why: Wide pill strips collide and hide primary actions; empty copy must explain filters vs no data.
- Impact: Tasks toolbar stays one row; list remains readable at tablet/mid widths.
- Follow-ups: UX-2 Split divider and toolbar parity.

### Stage Update - UX-2
- Changes: Widened Split divider hit area without changing ratio math; Split search row is elastic; keyboard arrows nudge the split.
- Why: A 5px grip is easy to miss; search collided at mid pane widths.
- Impact: Split is easier to resize and does not clip the search field.
- Follow-ups: UX-3 count/badge semantics.

### Stage Update - UX-3
- Changes: Tasks tab keeps a count pill and uses a red overdue **dot** (count in `title`); Gantt tab shows the same task count; group/manage chips use `taskCountPillStyle` subtle.
- Why: Avoid two competing numeric pills on the Tasks tab (DEC-022).
- Impact: Count language is consistent across list, Gantt labels, tabs, and Groups manage.
- Follow-ups: UX-4 focus and keyboard.

### Stage Update - UX-4
- Changes: Added `:focus-visible` rings; Enter/Space opens focused task rows; aria-labels on Filters, Split divider, CSV, assignee filter, and add-child controls.
- Why: Keyboard and screen-reader users need names and a visible focus path on Tasks/Split.
- Impact: Tab order through toolbar, list, and divider is usable without a mouse.
- Follow-ups: UX-5 smoke and docs closure.

### Stage Update - UX-5
- Changes: Extended smoke for Filters popover and Split divider; documented Tasks/Split UX in product-overview; closed the UX track on the roadmap.
- Why: Guard the highest-value UX-1–UX-4 outcomes without a broad E2E rewrite.
- Impact: Milestone UX is complete; next access-control stage remains B6.
- Follow-ups: Resume **B6** (invite / `updateRole`).

### Stage Update - Gantt timeline parked item
- Changes: Added Parked follow-ups entry for Gantt Day/Week rolling-window vs first-task anchor (not scheduled).
- Why: Keep the deferred timeline product choice visible on the roadmap without assigning a stage yet.
- Impact: Can be scheduled into Milestone UX or a dedicated gantt fix stage after analysis.
- Follow-ups: Analyze and lock a decision in `docs/decision-log.md` before implementation.
