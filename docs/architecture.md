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
