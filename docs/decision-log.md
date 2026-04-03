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

## Open Decisions
- Auth token/session strategy finalization (cookie vs token storage details).
- Billing provider and webhook verification approach.
- Audit log retention policy for admin operations.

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
