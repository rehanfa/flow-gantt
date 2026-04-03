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
