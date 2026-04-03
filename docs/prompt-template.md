# Stage Prompt Template

Use this template for every stage (A2, A3, B1, C2, etc.) so code and docs stay aligned.

---




## 1) Copy/Paste Prompt (Generic)

```text
Stage: <STAGE_ID> - <STAGE_NAME>

You are working in an iterative delivery process with living documentation.

Before coding:
1) Read and align with these docs (create only if missing):
   - docs/product-overview.md
   - docs/architecture.md
   - docs/domain-model.md
   - docs/api-contracts.md
   - docs/mvp-scope.md
   - docs/roadmap-and-phases.md
   - docs/decision-log.md
   - docs/testing-strategy.md
2) Summarize assumptions in 5 bullets.
3) If docs are stale or conflicting, update docs first and explain why.

Scope for this stage:
- <TASK_1>
- <TASK_2>
- <TASK_3>

Constraints:
- Do not expand scope beyond this stage.
- Do not change behavior unless this stage explicitly requires it.
- Keep changes small and reviewable.
- Preserve existing UX unless explicitly requested.

Implementation requirements:
- Implement in batches.
- After each batch, run lint/build checks and fix issues.
- If uncertain about removing code, keep it and mark for follow-up.

Documentation requirements (same PR/stage):
- Update only affected docs:
  - architecture.md (if structure changed)
  - domain-model.md (if entities/rules changed)
  - api-contracts.md (if interfaces/contracts changed)
  - mvp-scope.md (if scope changed)
  - roadmap-and-phases.md (status + next step)
  - decision-log.md (new/updated decisions)
  - testing-strategy.md (new test gates/checks)
- In each touched doc, add:
  - "Stage Update - <STAGE_ID>"
  - Changes / Why / Impact / Follow-ups

Final output format:
1) Scope completed (what was done)
2) Files changed
3) Docs updated
4) Validation results (lint/build/tests)
5) Risks or open questions
6) Next recommended stage
```

---

## 2) Quick Fill Checklist

Replace these placeholders before running:

- `<STAGE_ID>`: e.g. `A2`
- `<STAGE_NAME>`: e.g. `Extract constants and pure utils`
- `<TASK_1..3>`: 2-6 concrete tasks for this stage

Optional additions:

- Add "Non-goals" bullet list
- Add "Definition of done" checklist

---

## 3) Example (A1)

```text
Stage: A1 - Baseline docs and architecture skeleton

You are working in an iterative delivery process with living documentation.

Before coding:
1) Read and align with:
   - docs/product-overview.md
   - docs/architecture.md
   - docs/domain-model.md
   - docs/api-contracts.md
   - docs/mvp-scope.md
   - docs/roadmap-and-phases.md
   - docs/decision-log.md
   - docs/testing-strategy.md
2) Summarize assumptions in 5 bullets.
3) If docs are stale/conflicting, update docs first.

Scope for this stage:
- Create/initialize missing docs in `docs/` with concise baseline content.
- Define current-state and target-state architecture in docs.
- Create module/folder skeleton for refactor without moving business logic yet.

Constraints:
- No behavior changes.
- No feature additions.
- Keep app build/lint passing.

Implementation requirements:
- Keep code changes minimal and structural only.
- Avoid large logic moves in A1.
- Validate app still runs after skeleton creation.

Documentation requirements:
- Ensure these docs exist and are populated:
  - docs/product-overview.md
  - docs/architecture.md
  - docs/domain-model.md
  - docs/api-contracts.md
  - docs/mvp-scope.md
  - docs/roadmap-and-phases.md
  - docs/decision-log.md
  - docs/testing-strategy.md
- Add "Stage Update - A1" in each touched doc.

Final output format:
1) Scope completed
2) Files changed
3) Docs created/updated
4) Validation results
5) Risks/open questions
6) Next stage recommendation (A2)
```

---

## 4) Example (A2)

```text
Stage: A2 - Extract constants and pure utilities

You are working in an iterative delivery process with living documentation.

Before coding:
1) Read and align with:
   - docs/product-overview.md
   - docs/architecture.md
   - docs/domain-model.md
   - docs/api-contracts.md
   - docs/mvp-scope.md
   - docs/roadmap-and-phases.md
   - docs/decision-log.md
   - docs/testing-strategy.md
2) Summarize assumptions in 5 bullets.
3) If docs are stale/conflicting, update docs first.

Scope for this stage:
- Extract static constants (theme, enums, maps) from `gantt-app.jsx` into modular files.
- Extract pure non-React utility functions (date/task helpers, task normalization helpers) into `utils/` or `domain/` files.
- Update imports/exports with no behavior change.

Constraints:
- No feature changes.
- No UI changes.
- Keep behavior identical.
- Do not move React components, hooks, providers, or page-level view logic in this stage.

Implementation requirements:
- Implement in small batches.
- Prefer extracting:
  - theme/constants
  - task/date utility helpers
  - static config maps/enums
- Run lint/build after each batch.
- If a function has hidden React/state coupling, do not extract it in A2; leave it for a later stage and note it.

Documentation requirements:
- Update `docs/architecture.md` (new module locations and boundaries).
- Update `docs/roadmap-and-phases.md` (mark A2 progress/status).
- Update `docs/decision-log.md` if any extraction boundary decisions are made.
- Add `Stage Update - A2` in each touched doc.

Validation checklist:
- App builds successfully.
- No import/export errors.
- Task list, gantt, and split view still render.
- Task sorting/normalization behavior remains unchanged.

Final output format:
1) Scope completed
2) Files changed
3) Docs updated
4) Validation results
5) Risks/open questions
6) Next stage recommendation (A3)
```

---

## 5) Recommended Stage Sequence (Reference)

- A2 constants/utils extraction
- A3 shared UI extraction
- A4 hooks/contexts extraction
- A5 page/feature extraction
- A6 cleanup/dead code
- A8 API-ready boundaries
- B1+ access control
- C1+ monetization
- D1+ admin/operations
---

## 6) Example (A3)

```text
Stage: A3 - Extract shared primitive UI components

You are working in an iterative delivery process with living documentation.

Before coding:
1) Read and align with these docs (create only if missing):
   - docs/product-overview.md
   - docs/architecture.md
   - docs/domain-model.md
   - docs/api-contracts.md
   - docs/mvp-scope.md
   - docs/roadmap-and-phases.md
   - docs/decision-log.md
   - docs/testing-strategy.md
2) Summarize assumptions in 5 bullets.
3) If docs are stale or conflicting, update docs first and explain why.

Scope for this stage:
- Extract small presentational components from `gantt-app.jsx` into shared components:
- Avatar, Badge, Dot, TypePill, Modal shell components, small field wrappers

Constraints:
- Do not expand scope beyond this stage.
- Do not change behavior unless this stage explicitly requires it.
- Keep changes small and reviewable.
- Preserve existing UX unless explicitly requested.

Implementation requirements:
- Implement in batches.
- After each batch, run lint/build checks and fix issues.
- If uncertain about removing code, keep it and mark for follow-up.

Documentation requirements (same PR/stage):
- Update only affected docs:
  - architecture.md (if structure changed)
  - domain-model.md (if entities/rules changed)
  - api-contracts.md (if interfaces/contracts changed)
  - mvp-scope.md (if scope changed)
  - roadmap-and-phases.md (status + next step)
  - decision-log.md (new/updated decisions)
  - testing-strategy.md (new test gates/checks)
- In each touched doc, add:
  - "Stage Update - A3"
  - Changes / Why / Impact / Follow-ups

Validation checklist:
- App builds successfully.
- No import/export errors.
- Task list, gantt, and split view still render.
- Task sorting/normalization behavior remains unchanged.

Final output format:
1) Scope completed (what was done)
2) Files changed
3) Docs updated
4) Validation results (lint/build/tests)
5) Risks or open questions
6) Next recommended stage (A4)
```

---


## 7) Example (A4)

```text
Stage: A4 - Extract hooks/context modules

You are working in an iterative delivery process with living documentation.

Before coding:
1) Read and align with these docs (create only if missing):
   - docs/product-overview.md
   - docs/architecture.md
   - docs/domain-model.md
   - docs/api-contracts.md
   - docs/mvp-scope.md
   - docs/roadmap-and-phases.md
   - docs/decision-log.md
   - docs/testing-strategy.md
2) Summarize assumptions in 5 bullets.
3) If docs are stale or conflicting, update docs first and explain why.

Scope for this stage:
Extract hooks and contexts from `gantt-app.jsx`:
- useBreakpoint
- theme context hook
- toast context
- project modal context
- task filter context

Constraints:
- Do not expand scope beyond this stage.
- Do not change behavior unless this stage explicitly requires it.
- Keep changes small and reviewable.
- Preserve existing UX unless explicitly requested.

Implementation requirements:
- Keep provider wiring in App unchanged.
- No behavior changes.
- Run lint/build and fix.
- Implement in batches.
- After each batch, run lint/build checks and fix issues.
- If uncertain about removing code, keep it and mark for follow-up.

Documentation requirements (same PR/stage):
- Update only affected docs:
  - architecture.md (if structure changed)
  - domain-model.md (if entities/rules changed)
  - api-contracts.md (if interfaces/contracts changed)
  - mvp-scope.md (if scope changed)
  - roadmap-and-phases.md (status + next step)
  - decision-log.md (new/updated decisions)
  - testing-strategy.md (new test gates/checks)
- In each touched doc, add:
  - "Stage Update - A4"
  - Changes / Why / Impact / Follow-ups

Validation checklist:
- App builds successfully.
- No import/export errors.
- Task list, gantt, and split view still render.
- Task sorting/normalization behavior remains unchanged.

Final output format:
1) Scope completed (what was done)
2) Files changed
3) Docs updated
4) Validation results (lint/build/tests)
5) Risks or open questions
6) Next recommended stage (A5)
```

---

## 8) Example (A5)

```text
Stage: A5 - Extract page-level views

You are working in an iterative delivery process with living documentation.

Before coding:
1) Verify and align these docs (create only the missing docs listed here, then continue):
   - docs/product-overview.md
   - docs/architecture.md
   - docs/domain-model.md
   - docs/api-contracts.md
   - docs/mvp-scope.md
   - docs/roadmap-and-phases.md
   - docs/decision-log.md
   - docs/testing-strategy.md
2) Summarize assumptions in 5 bullets.
3) If docs are stale or conflicting, update the relevant docs before code changes and explain why.

Scope for this stage:
Extract large page-level views into feature folders:
- DashboardView
- ProjectsListView
- ProjectDashboardView
- TaskListView
- GanttView/SplitView/MembersView

Constraints:
- Do not expand scope beyond this stage.
- Do not change behavior unless this stage explicitly requires it.
- Keep changes small and reviewable.
- Preserve existing UX unless explicitly requested.

Implementation requirements:
- Preserve existing props, data flow, and runtime behavior.
- No API contract changes (frontend/backend interfaces remain the same).
- Implement in batches.
- After each batch, run these checks and fix issues before continuing:
  - npm run lint
  - npm run build
- If uncertain about removing code, keep it and mark for follow-up.

Documentation requirements (same PR/stage):
- Update only docs affected by this stage (plus any missing docs created in "Before coding"):
  - architecture.md (if structure changed)
  - domain-model.md (if entities/rules changed)
  - api-contracts.md (if interfaces/contracts changed)
  - mvp-scope.md (if scope changed)
  - roadmap-and-phases.md (status + next step)
  - decision-log.md (new/updated decisions)
  - testing-strategy.md (new test gates/checks)
- In each touched doc, add:
  - "Stage Update - A5"
  - Changes / Why / Impact / Follow-ups

Validation checklist:
- App builds successfully.
- No import/export errors.
- Task list, gantt, and split view still render.
- Task sorting/normalization behavior remains unchanged (verify via existing tests; if absent, include a manual verification note).

Final output format:
1) Scope completed (what was done)
2) Files changed
3) Docs updated
4) Validation results (lint/build/tests)
5) Risks or open questions
6) Deferred items / intentionally not done in A5
7) Next recommended stage (A6)
```

---


## 9) Example (A6)

```text
Stage: A6 - Extract modal/management features

You are working in an iterative delivery process with living documentation.

Before coding:
1) Verify and align these docs (create only the missing docs listed here, then continue):
   - docs/product-overview.md
   - docs/architecture.md
   - docs/domain-model.md
   - docs/api-contracts.md
   - docs/mvp-scope.md
   - docs/roadmap-and-phases.md
   - docs/decision-log.md
   - docs/testing-strategy.md
2) Summarize assumptions in 5 bullets.
3) If docs are stale or conflicting, update the relevant docs before code changes and explain why.

Scope for this stage:
Extract feature modals and inline managers:
- ManageGroupsModal/Inline
- ManageTypesModal/Inline
- ManageHolidaysInline
- AddProjectModal, MemberModal, TaskModal

Constraints:
- Do not expand scope beyond this stage.
- Do not change behavior unless this stage explicitly requires it.
- Keep changes small and reviewable.
- Preserve existing UX unless explicitly requested.

Implementation requirements:
- Preserve existing props, data flow, and runtime behavior.
- Keep all current behavior and state flow unchanged
- No API contract changes (frontend/backend interfaces remain the same).
- Implement in batches.
- After each batch, run these checks and fix issues before continuing:
  - npm run lint
  - npm run build
- If uncertain about removing code, keep it and mark for follow-up.

Documentation requirements (same PR/stage):
- Update only docs affected by this stage (plus any missing docs created in "Before coding"):
  - architecture.md (if structure changed)
  - domain-model.md (if entities/rules changed)
  - api-contracts.md (if interfaces/contracts changed)
  - mvp-scope.md (if scope changed)
  - roadmap-and-phases.md (status + next step)
  - decision-log.md (new/updated decisions)
  - testing-strategy.md (new test gates/checks)
- In each touched doc, add:
  - "Stage Update - A6"
  - Changes / Why / Impact / Follow-ups

Validation checklist:
- App builds successfully.
- No import/export errors.
- Task list, gantt, and split view still render.
- smoke test create/edit/delete flows
- Task sorting/normalization behavior remains unchanged (verify via existing tests; if absent, include a manual verification note).

Final output format:
1) Scope completed (what was done)
2) Files changed
3) Docs updated
4) Validation results (lint/build/tests)
5) Risks or open questions
6) Deferred items / intentionally not done in A6
7) Next recommended stage (A7)
```

---

## 10) Example (A7)

```text
Stage: A7 - Remove unused code safely after modularization

You are working in an iterative delivery process with living documentation.

Before coding:
1) Verify and align these docs (create only the missing docs listed here, then continue):
   - docs/product-overview.md
   - docs/architecture.md
   - docs/domain-model.md
   - docs/api-contracts.md
   - docs/mvp-scope.md
   - docs/roadmap-and-phases.md
   - docs/decision-log.md
   - docs/testing-strategy.md
2) Summarize assumptions in 5 bullets.
3) If docs are stale or conflicting, update the relevant docs before code changes and explain why.

Scope for this stage:
Perform dead-code cleanup after modularization:
- remove unused imports/functions/constants
- remove unreachable branches
- keep uncertain code and mark with TODO if unsure
- remove/wire unused shell helpers
- reduce lint warnings and prune stale imports
- continue peeling non-view shell components from gantt-app.jsx safely
- Remove Legacy* modal/management implementations from gantt-app.jsx.
- Keep extracted modules as single source of truth and reduce lint warning surface.
- Run full manual smoke checklist focused on task/group/type/holiday create-edit-delete and task normalization behavior.

Constraints:
- Do not expand scope beyond this stage.
- Do not change behavior unless this stage explicitly requires it.
- Keep changes small and reviewable.
- Preserve existing UX unless explicitly requested.

Implementation requirements:
- Preserve existing props, data flow, and runtime behavior.
- Keep all current behavior and state flow unchanged.
- No API contract changes (frontend/backend interfaces remain the same).
- Remove only code proven unused by static analysis/usages and runtime checks.
- If uncertain, keep code and mark with TODO + follow-up note.
- Implement in batches.
- After each batch, run these checks and fix issues before continuing:
  - npm run lint
  - npm run build

Documentation requirements (same PR/stage):
- Update only docs affected by this stage (plus any missing docs created in "Before coding"):
  - architecture.md (if structure changed)
  - domain-model.md (if entities/rules changed)
  - api-contracts.md (if interfaces/contracts changed)
  - mvp-scope.md (if scope changed)
  - roadmap-and-phases.md (status + next step)
  - decision-log.md (new/updated decisions)
  - testing-strategy.md (new test gates/checks)
- In each touched doc, add:
  - "Stage Update - A7"
  - Changes / Why / Impact / Follow-ups

Validation checklist:
- App builds successfully.
- No import/export errors.
- Task list, gantt, and split view still render.
- No new lint errors; warning surface reduced versus baseline.
- smoke test create/edit/delete flows for task/group/type/holiday.
- Task sorting/normalization behavior remains unchanged (verify via existing tests; if absent, include a manual verification note).

Final output format:
1) Scope completed (what was done)
2) Files changed
3) Docs updated
4) Validation results (lint/build/tests/manual smoke)
5) Risks or open questions
6) Deferred items / intentionally not done in A7
7) Next recommended stage (A8)
```

---


## 11) Example (A7.5)

```text
Stage: A7.5 - Finalize legacy fallback cleanup and smoke validation

You are working in an iterative delivery process with living documentation.

Before coding:
1) Verify and align these docs (create only the missing docs listed here, then continue):
   - docs/product-overview.md
   - docs/architecture.md
   - docs/domain-model.md
   - docs/api-contracts.md
   - docs/mvp-scope.md
   - docs/roadmap-and-phases.md
   - docs/decision-log.md
   - docs/testing-strategy.md
2) Summarize assumptions in 5 bullets.
3) If docs are stale or conflicting, update the relevant docs before code changes and explain why.

Scope for this stage:
Complete the deferred cleanup from A7 with behavior parity:
- Remove remaining Legacy* modal/management implementations from gantt-app.jsx only after usage verification.
- Remove any now-unused imports/functions/constants left after Legacy* removal.
- Resolve remaining lint warnings created by retained fallback code where safely removable.
- Keep uncertain logic only if absolutely necessary, mark with TODO + explicit follow-up.
- Run full manual smoke checklist focused on task/group/type/holiday create-edit-delete and task normalization behavior.

Constraints:
- Do not expand scope beyond this stage.
- Do not change behavior unless this stage explicitly requires it.
- Keep changes small and reviewable.
- Preserve existing UX unless explicitly requested.

Implementation requirements:
- Preserve existing props, data flow, and runtime behavior.
- Keep all current behavior and state flow unchanged.
- No API contract changes (frontend/backend interfaces remain the same).
- Remove only code proven unused by static analysis/usages and runtime checks.
- Implement in batches.
- After each batch, run these checks and fix issues before continuing:
  - npm run lint
  - npm run build
- If uncertain, keep code and mark with TODO + follow-up note.

Documentation requirements (same PR/stage):
- Update only docs affected by this stage (plus any missing docs created in "Before coding"):
  - architecture.md (if structure changed)
  - domain-model.md (if entities/rules changed)
  - api-contracts.md (if interfaces/contracts changed)
  - mvp-scope.md (if scope changed)
  - roadmap-and-phases.md (status + next step)
  - decision-log.md (new/updated decisions)
  - testing-strategy.md (new test gates/checks)
- In each touched doc, add:
  - "Stage Update - A7.5"
  - Changes / Why / Impact / Follow-ups

Validation checklist:
- App builds successfully.
- No import/export errors.
- Task list, gantt, and split view still render.
- No new lint errors; warning surface reduced versus the current 20-warning A7 baseline.
- smoke test create/edit/delete flows for task/group/type/holiday.
- Task sorting/normalization behavior remains unchanged (verify via existing tests; if absent, include a manual verification note).
- Legacy fallback paths removed or explicitly documented as deferred with rationale.

Final output format:
1) Scope completed (what was done)
2) Files changed
3) Docs updated
4) Validation results (lint/build/tests/manual smoke)
5) Risks or open questions
6) Deferred items / intentionally not done in A7.5
7) Next recommended stage (A7.75)
```

---


## 12) Example (A7.75)

```text
Stage: A7.75 - Incremental shell decomposition before A8

You are working in an iterative delivery process with living documentation.

Before coding:
1) Verify and align these docs (create only the missing docs listed here, then continue):
   - docs/product-overview.md
   - docs/architecture.md
   - docs/domain-model.md
   - docs/api-contracts.md
   - docs/mvp-scope.md
   - docs/roadmap-and-phases.md
   - docs/decision-log.md
   - docs/testing-strategy.md
2) Summarize assumptions in 5 bullets.
3) If docs are stale or conflicting, update the relevant docs before code changes and explain why.

Scope for this stage:
Start with incremental shell decomposition of `gantt-app.jsx` orchestration while preserving behavior:
- Focus on CSV/helpers/command/shell concerns only (do not start service/repository boundaries yet).
- Keep extraction incremental and low-risk.
- Use the same batch pattern for every slice:
  - small extraction batch
  - lint + build
  - focused manual smoke on impacted flows

Constraints:
- Do not expand scope beyond this stage.
- Do not change behavior unless this stage explicitly requires it.
- Keep changes small and reviewable.
- Preserve existing UX unless explicitly requested.

Implementation requirements:
- Preserve existing props, data flow, and runtime behavior.
- Keep all current behavior and state flow unchanged.
- No API contract changes (frontend/backend interfaces remain the same).
- Extract only one shell concern at a time (CSV, helpers, command palette, or shell composition utility).
- After each batch, run these checks and fix issues before continuing:
  - npm run lint
  - npm run build
- If uncertain, keep code and mark with TODO + follow-up note.

Documentation requirements (same PR/stage):
- Update only docs affected by this stage (plus any missing docs created in "Before coding"):
  - architecture.md (if structure changed)
  - domain-model.md (if entities/rules changed)
  - api-contracts.md (if interfaces/contracts changed)
  - mvp-scope.md (if scope changed)
  - roadmap-and-phases.md (status + next step)
  - decision-log.md (new/updated decisions)
  - testing-strategy.md (new test gates/checks)
- In each touched doc, add:
  - "Stage Update - A7.75"
  - Changes / Why / Impact / Follow-ups

Validation checklist:
- App builds successfully.
- No import/export errors.
- Task list, gantt, and split view still render.
- No new lint errors.
- Focused manual smoke checks passed for flows touched by each batch.
- Task sorting/normalization behavior remains unchanged (verify via existing tests; if absent, include a manual verification note).

Final output format:
1) Scope completed (what was done)
2) Files changed
3) Docs updated
4) Validation results (lint/build/tests/manual smoke)
5) Risks or open questions
6) Deferred items / intentionally not done in A7.75
7) Next recommended stage (A8)
```

---


## 13) Example (A8)

```text
Stage: A8 - Introduce service/repository boundaries

You are working in an iterative delivery process with living documentation.

Before coding:
1) Verify and align these docs (create only the missing docs listed here, then continue):
   - docs/product-overview.md
   - docs/architecture.md
   - docs/domain-model.md
   - docs/api-contracts.md
   - docs/mvp-scope.md
   - docs/roadmap-and-phases.md
   - docs/decision-log.md
   - docs/testing-strategy.md
2) Summarize assumptions in 5 bullets.
3) If docs are stale or conflicting, update the relevant docs before code changes and explain why.

Scope for this stage:
Introduce service/repository boundaries while preserving UI behavior:
- Create/standardize repository/service modules for:
  - projects
  - tasks
  - members
  - holidays
  - gantt
- Move data operations from view/monolith code to repository/service layer incrementally.
- Keep current local/in-memory behavior (no backend switch required in this stage).
- Keep UI components calling stable interfaces instead of direct storage/manipulation logic.

Constraints:
- Do not expand scope beyond this stage.
- Do not change behavior unless this stage explicitly requires it.
- Keep changes small and reviewable.
- Preserve existing UX unless explicitly requested.

Implementation requirements:
- Preserve existing props, data flow, and runtime behavior.
- Keep all current behavior and state flow unchanged.
- No API contract changes (frontend/backend interfaces remain the same).
- Implement in batches (one vertical slice at a time, e.g., tasks first).
- After each batch, run these checks and fix issues before continuing:
  - npm run lint
  - npm run build
- If uncertain about removing code, keep it and mark for follow-up.

Documentation requirements (same PR/stage):
- Update only docs affected by this stage (plus any missing docs created in "Before coding"):
  - architecture.md (if structure changed)
  - domain-model.md (if entities/rules changed)
  - api-contracts.md (if interfaces/contracts changed)
  - mvp-scope.md (if scope changed)
  - roadmap-and-phases.md (status + next step)
  - decision-log.md (new/updated decisions)
  - testing-strategy.md (new test gates/checks)
- In each touched doc, add:
  - "Stage Update - A8"
  - Changes / Why / Impact / Follow-ups

Validation checklist:
- App builds successfully.
- No import/export errors.
- Task list, gantt, and split view still render.
- smoke test create/edit/delete flows (projects/tasks/members/holidays as applicable).
- Task sorting/normalization behavior remains unchanged (verify via existing tests; if absent, include a manual verification note).
- UI behavior parity confirmed before/after repository extraction.

Final output format:
1) Scope completed (what was done)
2) Files changed
3) Docs updated
4) Validation results (lint/build/tests)
5) Risks or open questions
6) Deferred items / intentionally not done in A8
7) Next recommended stage (B1 or A8, depending on roadmap decision)
```

---
