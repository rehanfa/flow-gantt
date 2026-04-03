# Domain Model

## Purpose
Define core entities, relationships, and key invariants used by the application.

## Core Entities
- **User**: Authenticated identity (planned), can have roles per project.
- **Member**: Project-assigned person profile used for task assignment.
- **Project**: Container for tasks, groups, types, members, holidays, and settings.
- **Task**: Work item with hierarchy, schedule, assignee, status, priority, and metadata.
- **TaskType**: Type label with icon/color metadata (e.g., Task, Bug, Story).
- **Group/Section**: Logical grouping for tasks in list/split/gantt.
- **Holiday**: Non-working date metadata used in scheduling logic.
- **Role** (planned): Owner, Editor, Viewer with capability restrictions.
- **Plan/Subscription** (planned): Entitlement source for feature gating.

## Key Relationships
- Project has many Tasks (tree), Members, Groups, TaskTypes, Holidays.
- Task may have zero or many child Tasks.
- Task belongs to one Group and can have one Assignee.
- Role assignment is per user per project (planned).
- Subscription/Plan scopes feature access for user/org/project (planned).

## Key Invariants
- Task tree order is normalized by start date (`normalizeTaskTree` behavior).
- Parent task dates can be derived from direct children.
- Task type icon/color should resolve from project-specific type metadata.
- Group rename/reorder should remain consistent across all task views.

## Open Questions
- Organization/team model: global members vs project-local members.
- Source of truth for IDs once backend is integrated.
- Final permissions granularity for collaboration features.

## Stage Updates
### Stage Update - A1
- Changes: Added baseline entities, relationships, and invariants.
- Why: Establish domain vocabulary before API and auth milestones.
- Impact: Reduces ambiguity in future prompts and implementation.
- Follow-ups: Expand with role and subscription entities in Milestones B/C.
