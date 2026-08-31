# Domain Model

## Purpose
Define core entities, relationships, and key invariants used by the application.

## Core Entities
- **User**: Authenticated identity (planned), can have roles per project.
- **Session**: Auth lifecycle snapshot containing auth status, user identity, token metadata, and refresh eligibility.
- **Member**: Project-assigned person profile used for task assignment.
- **Project**: Container for tasks, groups, types, members, holidays, and settings.
- **Task**: Work item with hierarchy, schedule, assignee, status, priority, and metadata.
- **TaskType**: Type label with icon/color metadata (e.g., Task, Bug, Story).
- **Group/Section**: Logical grouping for tasks in list/split/gantt.
- **Holiday**: Non-working date metadata used in scheduling logic.
- **ProjectRole**: Collaboration role on a project — `owner` | `editor` | `viewer` — evaluated via the domain capability matrix (`rbacPolicy`). Distinct from **Member.role** display labels (`Admin` / `Member` / `Viewer`).
- **Membership**: `{ userId?, email?, role: ProjectRole }` entry on `project.memberships` binding a user to a ProjectRole.
- **Plan/Subscription** (planned): Entitlement source for feature gating (Milestone C; not RBAC).

## Key Relationships
- Session belongs to one authenticated User when present; anonymous sessions have no user.
- Project has many Tasks (tree), Members, Groups, TaskTypes, Holidays, and optional Memberships.
- Task may have zero or many child Tasks.
- Task belongs to one Group and can have one Assignee.
- ProjectRole is resolved per user per project (membership first, then session roles, else viewer).
- Subscription/Plan scopes feature access for user/org/project (planned).

## Key Invariants
- Session status is derived from token/session metadata: `anonymous`, `authenticated`, or `expired`.
- `getSession()` may trigger refresh when the session is close to expiry and the adapter reports refresh capability.
- Mutating domain services require a ProjectRole and must `assertCapability` before applying changes; UI capability presentation (`can` / hide/disable) is not authoritative (**DEC-026**).
- Missing or unmatched `project.memberships` entries resolve to `viewer` (deny-by-default for writes).
- Member.role display labels must not be treated as ProjectRole values.
- A project must keep at least one `owner` membership after invite/role-update/remove/transfer (**DEC-027**).
- New projects seed the creating user as an `owner` membership when an actor is provided.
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

### Stage Update - B1
- Changes: Added `Session` as a first-class entity and documented the new auth lifecycle invariants around status derivation, identity presence, and refresh eligibility.
- Why: B1 introduces the auth service seam and needs the session model documented before auth UI or guarded routes build on it.
- Impact: Future B-stage work can depend on a shared session vocabulary instead of coupling directly to transport payload shapes.
- Follow-ups: Extend the model with project-scoped role assignments and permission evaluation in B4-B6.

### Stage Update - B2
- Changes: No new domain entities; confirmed that shell UI consumes the existing Session DTO via AuthCtx for signup/login/Google/logout flows while anonymous access remains allowed until B3.
- Why: Keep domain vocabulary stable while auth chrome lands.
- Impact: B3 can introduce access rules without renaming Session fields.
- Follow-ups: Document authenticated-only invariants when route guards land in B3.

### Stage Update - B3
- Changes: Documented that product shell access requires an authenticated Session after bootstrap; anonymous/expired sessions are limited to the auth gate until sign-in succeeds.
- Why: Capture the B3 access invariant without adding new entities.
- Impact: Downstream RBAC stages can assume callers are already past shell authentication.
- Follow-ups: Add project-scoped role assignment entities in B4–B6.

### Stage Update - B4
- Changes: Promoted ProjectRole and Membership; documented capability-assert invariants and the split from Member.role labels (**DEC-025**).
- Why: B4 enforces collaboration roles in domain services and needs stable vocabulary.
- Impact: B5/B6 can build UI and invite flows on the same role/membership model.
- Follow-ups: B6 owns invite/`updateRole` mutation of memberships; Milestone C owns plan entitlements.

### Stage Update - B5
- Changes: Clarified that UI hide/disable presentation uses the same capability names but does not replace service `assertCapability` (**DEC-026**).
- Why: Keep domain authority explicit while UI chrome lands.
- Impact: Invite/role-update (B6) can mutate memberships without changing the capability vocabulary.
- Follow-ups: B6 owns invite/`updateRole` mutation of memberships.

### Stage Update - B6
- Changes: Documented last-owner invariant and creator-as-owner seeding; invite/update/remove/transfer mutate `project.memberships` only (not Member assignment profiles) (**DEC-027**).
- Why: Keep collaboration access distinct from task-assignment Member records.
- Impact: Role resolution continues to read the same membership list the UI now edits.
- Follow-ups: Remote membership persistence and email invite delivery; Milestone C owns plan entitlements.
