# Testing Strategy

## Purpose
Define practical validation gates per milestone to reduce regressions.

## Current Baseline
- Vitest covers the extracted domain services in `tests/unit`.
- Playwright provides a minimal browser smoke suite in `tests/smoke`.
- Lint/build checks available in project scripts.

## Automation Commands
- `npm run test` or `npm run test:unit` for fast service-level checks.
- `npm run test:smoke` for the minimal browser regression suite.
- `npm run test:all` to run both layers before a larger change or stage handoff.

## Smoke Coverage
The Playwright smoke suite in `tests/smoke/app-smoke.spec.js` currently covers:
- App boot and opening `Project Atlas`
- Project tab rendering for `Tasks`, `Gantt`, `Split`, `Members`, and `Holidays`
- Tasks Filters popover and Split divider presence
- Task create, edit, and delete flow
- Member add, edit, and remove flow
- Project add, edit, and delete flow
- CSV import smoke for holidays, members, and tasks
- CSV export smoke for holidays, members, and tasks
- Group add/save flow plus task-view rendering after group changes
- Auth gate landing for anonymous boot
- Auth sign-in / sign-out through AuthGate + sidebar Sign Out (local adapter)
- Auth empty-submit validation error on the auth gate
- Local session restore after reload
- Return-to project location restore after reload
- Viewer UI capability presentation (hide delete/member manage/import; disable New Project/Edit/Add Task/settings; export OK; `n` shortcut no-op)
- Editor UI capability presentation (no delete/member manage/invite; task create and settings save OK)
- Owner invite / role-update / remove collaborator on Members Access

Current intentional limits:
- The suite is a narrow regression net, not full end-to-end coverage
- It does not yet cover billing, admin, remote membership APIs, or exhaustive auth error states
- It prefers one happy-path scenario per core workflow to stay fast and maintainable

## Stage Gates

### Milestone A (Refactor)
- No behavior changes allowed.
- Must pass lint/build after each extraction batch.
- Smoke-check critical flows:
  - create/edit/delete task
  - list/gantt/split rendering
  - groups/types updates reflected across views

### Milestone B (Auth/Roles)
- Validate auth flows:
  - signup/login/logout
  - session persistence and expiry behavior
- Validate the auth seam before UI rollout:
  - local adapter returns normalized anonymous/authenticated sessions
  - remote adapter unwraps backend session payloads and maps 401 session fetches to anonymous state
  - `getSession()` refreshes expiring sessions when refresh capability exists
- Validate permission enforcement:
  - editor can edit
  - editor cannot delete project
  - viewer read-only behavior
  - owner can invite / update / remove collaborators; last owner cannot be removed or demoted
- Validate backend rate limiting baseline (Spring Boot `Filter` / `HandlerInterceptor` — see `docs/api-contracts.md`):
  - **Throttling contract:** over-limit requests receive **`429`**, response JSON includes **`requestId`**, response headers include **`Retry-After`** (aligned with optional body `details.retryAfterSeconds` when present).
  - **Tiers:** auth routes and billing/admin-sensitive routes use **stricter** buckets than read traffic; mutations sit between read and auth.
  - **Keys:** authenticated traffic is limited primarily by **`userId`** (and **`role`** where policy differs); unauthenticated or unknown identity falls back to **IP** with conservative caps; **apiKey** identity applies when those endpoints exist.
  - **Abuse:** repeated failed login or credential checks hit **429** (not only HTTP 401/403) once limits are exceeded.
- **Release gate (production auth / billing):** do not expose public auth or billing APIs until tiered middleware limits are **on**, **`429`** responses meet the contract above, and **429/auth/billing visibility** exists (metrics or log queries — tooling TBD).

### Milestone C (Plans/Billing)
- Validate gating:
  - blocked actions show upgrade UX
  - entitlements refresh correctly after status changes
- Validate billing states:
  - active/past_due/canceled/trial behavior in UI
- Validate plan-aware rate-limit tuning:
  - tier-specific limits apply correctly by subscription plan
  - billing/checkout endpoints enforce strict thresholds

### Milestone D (Admin)
- Validate admin-only access.
- Validate role/subscription changes apply correctly.
- Validate audit entries for sensitive operations.
- Validate operations visibility and controls:
  - rate-limit events/metrics are observable
  - operational limit adjustments are auditable

## Regression Checklist (Always)
- App boots successfully.
- Navigation between pages/tabs works.
- No console errors in core paths.
- No broken imports after refactor.

## Stage Updates
### Stage Update - A1
- Changes: Added milestone-based test gates and baseline regression checklist.
- Why: Keep refactor and feature work verifiable per stage.
- Impact: Future stage prompts can include explicit acceptance checks.
- Follow-ups: Add automated test targets as modules are extracted.

### Stage Update - A4
- Changes: Re-validated lint/build gates after extracting shared hook/context modules into `src/hooks`.
- Why: Ensure context/hook extraction did not introduce import/export regressions.
- Impact: Confirms Milestone A no-behavior-change constraints remain intact through A4.
- Follow-ups: Add focused smoke checks for extracted modules once A5 splits page-level code.

### Stage Update - A5
- Changes: Added an `npm run lint` script (ESLint + `eslint-plugin-react`) scoped to `gantt-app.jsx`, `main.jsx`, and `src/`; fixed latent `no-undef` issues (`REGION_HOLIDAYS` import, `AddProjectModal` `isMobile`/`useBreakpoint`); verified `npm run build` after view extraction.
- Why: Give Milestone A a repeatable static check alongside build, and catch missing imports when files move.
- Impact: Lint reports warnings on legacy unused bindings; build remains the hard gate for correctness.
- Follow-ups: Reduce warning noise in A6; add `eslint-plugin-react-hooks` if exhaustive-deps comments return.

### Stage Update - A6
- Changes: Re-ran `npm run lint` and `npm run build` after extracting modal/inline management modules; build passed and lint remained warning-only.
- Why: Validate that extraction wiring preserved imports/exports and runtime compilation.
- Impact: Confirms Milestone A behavior-preserving gates still hold after moving settings and modal features out of the monolith.
- Follow-ups: Add focused smoke checks for groups/types/holidays/project/task modal flows in the next stage and remove temporary legacy fallbacks.

### Stage Update - A7
- Changes: Repeated staged cleanup validation with `npm run lint` and `npm run build` after dead-code pruning in `gantt-app.jsx` and extracted feature views.
- Why: Ensure warning reduction work does not introduce import/export regressions or build failures.
- Impact: Lint warnings reduced from 60 to 20; build remains green and warning concentration now points to retained legacy fallback blocks only.
- Follow-ups: Execute the manual smoke checklist (task/group/type/holiday create-edit-delete and task normalization checks) before deleting the remaining `Legacy*` fallback implementations.

### Stage Update - A7.5
- Changes: Ran `npm run lint` and `npm run build` after removing all remaining `Legacy*` fallback implementations from `gantt-app.jsx`; lint is now warning-free and build remains green.
- Why: Validate that fallback cleanup did not introduce import/export breakage or compilation regressions.
- Impact: Static quality gates improved from the A7 baseline (20 warnings to 0), reducing noise for subsequent stages.
- Follow-ups: Complete focused manual smoke checks for task/group/type/holiday create-edit-delete paths plus task sorting/normalization parity, and record results in the stage PR notes.

### Stage Update - A7.75
- Changes: Re-ran `npm run lint` and `npm run build` after extracting CSV shell orchestration into `src/app/shell/createCsvHandlers.js`; both checks passed.
- Why: Confirm that the shell concern extraction preserved import/export wiring and build integrity.
- Impact: Static gates remain green while reducing CSV logic concentration in `gantt-app.jsx`.
- Follow-ups: Run focused manual smoke for CSV task/member/holiday import-export/template flows and include a task sorting/normalization parity note for this stage output.

### Stage Update - A8
- Changes: Re-ran `npm run lint` and `npm run build` after the A8 seed-data move, after the first in-memory repository/service slice (`projectRepository`, `memberRepository`, `taskService`, `holidayService`, `ganttService`), again after the project settings slice (`projectSettingsService`) plus the follow-up `TaskListView` hook-order fix, again after the CSV import slice (`csvImportService`), again after the member orchestration slice (`memberService`), again after the project form slice (`projectService`), and again after the holiday CSV import cleanup in `holidayService`; all checks passed. Focused browser smoke then verified app load, project open, Tasks/Gantt/Split rendering, Holidays rendering, new-project modal open, CSV task/member/holiday imports, member add/edit/remove, task create/delete, and group-management rendering parity.
- Why: Confirm each A8 batch preserved imports/exports and compilation while direct data-manipulation logic moved behind stable domain interfaces, and use runtime smoke to catch view-level regressions not covered by static checks.
- Impact: Static validation remained green throughout A8, the `Tasks` tab regression found during smoke was fixed in-stage, and the targeted parity checks completed without surfacing additional A8 regressions.
- Follow-ups: Treat A8 validation as complete; expand automated regression coverage later only if these flows become frequent change hotspots.

### Stage Update - B0
- Changes: Expanded Milestone B test gates with **implementation-ready** rate-limit checks (tiered Spring middleware, key dimensions, **`429`/`Retry-After`/`requestId`**), and added explicit **production release-gate** language for auth/billing alongside observability expectations.
- Why: B0 is documentation-only; testing strategy must spell out what “done” means when the backend arrives, without implying frontend changes in this stage.
- Impact: B1+ acceptance criteria for throttling and production readiness are traceable to `docs/api-contracts.md` and **DEC-020**.
- Follow-ups: When Kotlin endpoints exist, add automated or scripted load tests per tier; keep smoke suite focused until auth E2E is in scope.

### Stage Update - B1
- Changes: Added focused unit coverage for the auth/session seam (`authService`, local adapter, remote adapter, and auth HTTP client) and kept the existing lint/build/unit gates as the B1 validation baseline.
- Why: B1 introduces a new architectural boundary with lifecycle rules that are cheap to verify directly and not yet visible in the smoke UI.
- Impact: Refresh behavior, payload normalization, and remote error mapping now have automated regression coverage before B2 starts layering UI flows on top.
- Follow-ups: Add smoke/E2E coverage only once login/signup/session restore screens exist; keep the current tests seam-focused until then.

### Stage Update - B2
- Changes: Added unit coverage for `mapAuthError` (`401`/`403`/`429`/fallback) and Playwright smoke for sidebar sign-in, sign-out, and empty-submit validation against the local auth adapter.
- Why: Auth UI is now user-visible; regression coverage must guard the happy path and basic client validation without depending on a live backend.
- Impact: Auth chrome and error-mapping regressions are caught by `npm run test:unit` and `npm run test:smoke`.
- Follow-ups: Extend smoke in B3 for protected-route redirects and session-restore edge cases.

### Stage Update - B3
- Changes: Added unit coverage for `authGuard` / `shellLocation` and local session persistence; updated Playwright helpers to sign in via AuthGate before protected flows; added smoke for anonymous gate landing, sign-out return to gate, reload session restore, and return-to project restore.
- Why: Shell gating changes the default landing surface and would otherwise break the existing smoke suite.
- Impact: Auth-guard regressions are covered in CI; protected flows share `signInAsLocalUser`.
- Follow-ups: Add RBAC/capability smoke in B4–B5 once policy enforcement is visible.

### Stage Update - B4
- Changes: Added unit coverage for `rbacPolicy` / `resolveProjectRole` and service-level authorization denials (viewer/editor forbidden cases); kept existing Playwright smoke green under default local `owner` sessions. No broad UI hide/disable smoke (deferred to B5).
- Why: Policy and service asserts are the B4 source of truth and are cheapest to verify in unit tests.
- Impact: Capability matrix and role-resolution edge cases are guarded by `npm run test:unit`; smoke still validates owner happy paths.
- Follow-ups: Add UI capability smoke in B5 once restricted actions are hidden/disabled.

### Stage Update - B5
- Changes: Added unit coverage for capability UI helpers; extended Playwright smoke for `viewer@ganttflow.local` (no Delete/member manage/import; New Project/Edit/Add Task/settings disabled; export OK; `n` shortcut no-op) and `editor@ganttflow.local` (no Delete/member manage; task create and settings save OK); owner smoke remains green.
- Why: Hybrid hide/disable presentation must stay aligned with the B4 matrix across roles.
- Impact: `npm run test:unit` and `npm run test:smoke` cover presentation + residual service backstop paths for local demo roles.
- Follow-ups: Add invite/role-update collaboration smoke in B6.

### Stage Update - B6
- Changes: Added unit coverage for invite/duplicate/last-owner/transfer and creator-as-owner project seeding; extended Playwright smoke for owner invite → role change → remove, and editor/viewer absence of the invite form.
- Why: Collaboration mutations need both cheap domain guards and a narrow UI happy path.
- Impact: `npm run test:unit` and `npm run test:smoke` cover local membership operations and role presentation.
- Follow-ups: Remote membership HTTP examples when Spring controllers land.

### Stage Update - UX-5
- Changes: Smoke now asserts the Tasks Filters control (opens `task-filter-overdue`) and the Split divider; documented as a narrow UX guardrail.
- Why: UX-1–UX-4 change chrome that the existing tab-open smoke would not notice.
- Impact: `npm run test:smoke` covers Filters + divider without expanding into full a11y E2E.
- Follow-ups: B6 invite/role-update smoke.
