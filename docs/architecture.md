# Architecture

## Purpose
Describe the current and target technical architecture, boundaries, and module ownership.

## Current State
- UI, state, domain helpers, and utility logic are heavily concentrated in `gantt-app.jsx`.
- Root entrypoint is `main.jsx`, which currently imports `gantt-app.jsx` directly.
- Context providers (theme, toast, modal/filter helpers) are colocated in the monolith file.
- Task operations (add/edit/delete/normalize) are implemented inline across views.
- No formal API client/repository boundary yet; app runs from local in-memory state.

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

`gantt-app.jsx` now imports theme objects, static constants, and pure utility helpers from these modules while React components, hooks, contexts, and page-level view logic remain in the monolith for later stages.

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

## Architecture Rules
- Keep business logic in pure domain/service layers when possible.
- Keep components focused on rendering and interaction orchestration.
- Avoid direct API/transport logic in view components.
- Keep interfaces stable and explicit between layers.

## Risks
- Regressions during large file extraction.
- Hidden coupling between component state and helper functions.
- Duplicate logic if extraction is done without clear ownership.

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
