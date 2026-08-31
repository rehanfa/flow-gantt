# Product Overview

## Purpose
FlowGantt is a project planning and collaboration application for managing tasks, timelines, members, groups, and task types with list, split, and Gantt views.

## Current State
- Frontend is a React single-page app currently centered around a large `gantt-app.jsx`.
- Data is currently managed in frontend state with seed/demo data.
- Core capabilities include task CRUD, hierarchy (children), grouping, filtering, timeline views, CSV import/export, and project/member management.
- Deployment supports Docker + Nginx with HTTPS setup for production domains.

## Primary Users
- Project owners/managers planning work.
- Team members collaborating on tasks and progress.

## Core Value
- Single workspace for task planning and timeline visualization.
- Fast switching between list and timeline representations.
- Collaboration-ready foundations (members, sharing roadmap).

## Tasks, Split, and tab counts (Milestone UX)
- **Tasks toolbar:** Search plus a **Filters** popover (type, status, priority, assignee, overdue). Control heights are shared (`taskViewTokens`).
- **Tasks columns:** Wide layouts show Name, Due, Progress, Assignee, Priority, Status. Mid width hides Progress and Assignee. Compact/small layouts keep Name, dates under the title, Priority, and Status.
- **Empty states:** No tasks vs no matches after filters (clear-filters action).
- **Split:** Left task rail + Gantt; a wider divider hit target resizes the panes. Small viewports stay chart-first. Search in the rail compresses instead of colliding.
- **Tab counts:** Tasks and Gantt share a task-count pill. Tasks adds a red **dot** when any task is overdue (detail in the tab `title`). Group headers and Groups manage use the same **subtle** count chip.

## Open Questions
- Final target personas and pricing tiers.
- Team/organization model for multi-project collaboration.
- Required compliance/security requirements for production launch.

## Stage Updates
### Stage Update - A1
- Changes: Created baseline product overview.
- Why: Establish shared context before refactor and backend integration.
- Impact: Future prompts can reference product intent without restating it.
- Follow-ups: Update after auth, roles, and billing milestones.

### Stage Update - UX-5
- Changes: Documented Tasks Filters popover, responsive columns, Split divider/search, and tab count/overdue-dot semantics.
- Why: Milestone UX closure needs a product-facing description of the polished list and split shells.
- Impact: Later stages can cite this section instead of restating chrome rules.
- Follow-ups: Do not reopen UX unless a product rule changes.

### Stage Update - B6
- Changes: Members tab Access list lets owners invite, change ProjectRole, and remove collaborators (assignment Team profiles stay separate).
- Why: Collaboration sharing is now a visible product surface.
- Impact: Access changes apply immediately in the local app; email invites are not sent.
- Follow-ups: Remote invite delivery with the backend.
