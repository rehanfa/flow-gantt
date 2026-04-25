# Milestone UX — Stage Prompts (Parallel Track)

Use these prompts **step-by-step** for **Milestone UX** (Tasks & Split polish).  
This track runs **in parallel** with Milestone B (and later work); it does **not** replace B2–B6 ordering.

They follow `docs/prompt-template.md` and align to:
- Frontend app in this repo (`src/features/views`, `gantt-app.jsx`, shared tokens).
- **No** backend contract changes unless a step explicitly says otherwise.

**Roadmap:** `docs/roadmap-and-phases.md` — section **Parallel track — Milestone UX**.  
**Decisions:** `docs/decision-log.md` — **DEC-022**.

## Recommended Model By Step
- UX-1: GPT-5.4 or Sonnet 4.6 (layout + responsive toolbar behavior).
- UX-2: GPT-5.4 (split layout, hit targets, toolbar parity).
- UX-3: Composer 2 Fast or GPT-5.3 Codex (token reuse and small visual consistency passes).
- UX-4: Sonnet 4.6 (accessibility and keyboard behavior).
- UX-5: Composer 2 Fast (docs, smoke checklist, closure).

## Recommended Order
- UX-1 → UX-2 → UX-3 can overlap lightly after UX-1 lands shared toolbar patterns.
- UX-4 should follow UX-1–UX-3 when stable DOM structure exists.
- UX-5 closes the track (tests + docs + roadmap status).

---

## Prompt — UX-1

```text
Step: UX-1 - Tasks tab toolbar and responsive columns

You are working in an iterative delivery process with living documentation.

Before coding:
1) Read and align with:
   - docs/product-overview.md
   - docs/roadmap-and-phases.md (Parallel track — Milestone UX)
   - docs/decision-log.md (especially DEC-022)
   - docs/testing-strategy.md
2) Summarize assumptions in 5 bullets.
3) If docs conflict with the codebase, prefer fixing docs in a small follow-up only after UX behavior is correct.

Scope for this step:
- **Tasks** (`TaskListView.jsx`): toolbar row uses a stable vertical rhythm (consistent control heights, alignment with sibling shell chrome).
- **Desktop:** primary filters live in a **popover** anchored to a Filters control; avoid a permanently visible multi-pill strip on wide layouts unless product docs require it.
- **Responsive columns:** at a **mid** breakpoint, hide lower-priority columns (e.g. Progress, Assignee) while keeping Name/Dates/Status; thresholds should match existing `useBreakpoint` / width tokens if present.
- **Empty / filtered-empty:** clear copy and a visible path to clear filters or add a task where applicable.
- Reuse or extend shared styling helpers (e.g. `src/features/views/shared/taskViewTokens.js`, `viewStyles.js`) instead of duplicating magic numbers.

Constraints:
- Do not expand scope beyond Tasks list UX in this step (no auth, no billing, no new APIs).
- Do not change task domain rules or sort order unless fixing a clear regression.
- Keep changes reviewable; preserve existing callbacks/props contracts.

Implementation requirements:
- After edits, run lint and build; fix new issues you introduce.
- If you add Playwright coverage, keep selectors stable (`data-testid` where needed).

Documentation requirements (same PR or immediate follow-up):
- Update docs/roadmap-and-phases.md: Stage status for **UX-1** and a short **Stage Update - UX-1** (Changes / Why / Impact / Follow-ups).

Final output format:
1) Scope completed
2) Files changed
3) Validation (lint/build; manual or smoke notes)
4) Risks / follow-ups
```

---

## Prompt — UX-2

```text
Step: UX-2 - Split view rail, divider, and Gantt/Split toolbar parity

You are working in an iterative delivery process with living documentation.

Before coding:
1) Read and align with:
   - docs/product-overview.md
   - docs/roadmap-and-phases.md
   - docs/decision-log.md (DEC-022)
   - docs/testing-strategy.md
2) Summarize assumptions in 5 bullets.

Scope for this step:
- **Split** (`SplitView.jsx`, `SplitTaskPanel.jsx`, `GanttPanel.jsx` as needed):
  - **Divider:** widen the draggable hit area (transparent padding or overlay) without changing the logical split ratio behavior.
  - **Split task header / search:** allow the search/filter row to use horizontal space elastically (wrap or compress secondary actions) so controls do not collide at mid widths.
  - **Toolbar parity:** align patterns with **Gantt** where appropriate (e.g. mid-width **View** menu, **Assignee** filter using `compactLabel` when narrow). Small Split mode may remain chart-first (`hideLabelColumn`) per existing product direction.
- Do not introduce scroll-sync between panes unless explicitly in scope and tested.

Constraints:
- No backend or auth changes.
- Preserve split state persistence and task/chart interaction contracts.
- Keep diffs focused on layout, styles, and non-breaking prop wiring.

Implementation requirements:
- Lint/build after changes.
- Manual smoke: open Split, drag divider, resize window through breakpoints, open View/Assignee menus.

Documentation requirements:
- docs/roadmap-and-phases.md: **UX-2** status + **Stage Update - UX-2**.

Final output format:
1) Scope completed
2) Files changed
3) Validation
4) Risks / follow-ups
```

---

## Prompt — UX-3

```text
Step: UX-3 - Counts, badges, and pill semantics (Tasks, Split, tabs)

You are working in an iterative delivery process with living documentation.

Before coding:
1) Read docs/decision-log.md (DEC-022) and docs/roadmap-and-phases.md.
2) Inspect `src/features/views/shared/taskViewTokens.js` and current usages in Task list, Split, Gantt, and project tab bar.

Scope for this step:
- **Unify pill/badge semantics** where counts appear:
  - **Group headers / tree:** prefer **subtle** count treatment.
  - **Inline done/total** (e.g. "3/5"):** prefer **mini** treatment.
  - **Overdue / alert:** reserve stronger color for true alert cases; tab **Tasks** may show a red dot when overdue tasks exist, with full detail in native `title` (not a second competing pill).
- **Gantt** tab count: align with the same token language as Tasks when a count pill is shown.
- **Manage groups/types** inline surfaces: align count chips with the same variants if they show task counts.
- Avoid duplicate sources of truth for the same number in one row (one primary count + tooltip/detail is enough).

Constraints:
- Visual-only / presentation-layer changes unless you find a genuine bug in count calculation.
- No new dependencies.

Implementation requirements:
- Centralize shared class fragments in `taskViewTokens.js` (or extend existing exports); remove redundant inline duplicates where safe.
- Lint/build.

Documentation requirements:
- docs/roadmap-and-phases.md: **UX-3** + **Stage Update - UX-3**.
- If you change a product-visible rule (what is "overdue"), add a one-line note to docs/product-overview.md or docs/decision-log.md (DEC-022 follow-up).

Final output format:
1) Scope completed
2) Files changed
3) Validation
4) Risks / follow-ups
```

---

## Prompt — UX-4

```text
Step: UX-4 - Focus, keyboard, and accessible labels

You are working in an iterative delivery process with living documentation.

Before coding:
1) Read docs/testing-strategy.md and docs/decision-log.md.
2) Identify interactive targets in Tasks list and Split task rail (filters, tabs, rows, divider, primary buttons).

Scope for this step:
- **Visible focus:** ensure `:focus-visible` outlines or equivalent design-system-consistent rings on interactive controls (not removed for aesthetics without a replacement).
- **Keyboard:** where rows are clickable to open/edit a task, support **Enter** (and Space where appropriate) when focus is on the row or its primary focusable child, without breaking text inputs.
- **Aria / labels:** filter toggles, icon-only buttons, and the split divider should have accessible names (`aria-label` / `title` as backup where appropriate).
- Respect existing modal/dialog focus traps; do not regress escape handling.

Constraints:
- Scope limited to Tasks + Split surfaces touched in UX-1–UX-3 unless a trivial shared fix is required in a parent shell.
- No experimental ARIA roles without testing in VoiceOver or documented rationale.

Implementation requirements:
- Lint/build.
- Manual keyboard pass: Tab through Tasks toolbar, into list, open task; Tab through Split rail and divider.

Documentation requirements:
- docs/roadmap-and-phases.md: **UX-4** + **Stage Update - UX-4**.
- If new smoke steps are required, note them for UX-5.

Final output format:
1) Scope completed
2) Files changed
3) Validation
4) Risks / follow-ups
```

---

## Prompt — UX-5

```text
Step: UX-5 - Milestone UX closure (smoke, docs, roadmap)

You are working in an iterative delivery process with living documentation.

Before coding:
1) Read docs/roadmap-and-phases.md, docs/product-overview.md, docs/testing-strategy.md, and tests/smoke/app-smoke.spec.js (or equivalent).

Scope for this step:
- **Automated smoke (Playwright):** add or extend minimal tests that guard the highest-value UX-1–UX-4 outcomes (e.g. Tasks tab visible, filter control present, Split divider exists, optional focus/visibility checks only if stable in CI).
- **Docs:** update `docs/product-overview.md` with a short subsection or bullets describing Tasks toolbar, Split modes, and tab count semantics (keep it high-level).
- **Roadmap:** set **UX-1–UX-4** status to **Completed** if work is done; always add a consolidated **Stage Update - UX-5** (Changes / Why / Impact / Follow-ups) and mark **UX-5** completed when closure criteria are met.
- **Decision log:** if any UX rule changed during UX-1–UX-4 without a DEC entry, add a brief **DEC-023** (or append to DEC-022 per project convention) — prefer one small DEC over silent drift.

Constraints:
- Do not broaden product scope; this is closure and guardrails only.
- Smoke tests must be deterministic (use `.first()` / scoped locators if multiple matches; avoid strict-mode flakes).

Implementation requirements:
- Run smoke suite locally or document CI expectation.
- Lint/build clean.

Final output format:
1) Closure checklist (each UX-n addressed)
2) Files changed
3) Test commands and results
4) Recommended next milestone focus (e.g. resume B2)
```
