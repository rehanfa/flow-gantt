# MVP Scope

## Purpose
Capture what is in/out of MVP and what will be phased after launch.

## In Scope (Current + Planned MVP)
- Project and task management across list/split/gantt views.
- Member assignment and collaboration basics.
- Authentication: email/password + Google.
- Project sharing with role-based permissions (owner/editor/viewer).
- Plan-based feature restrictions.
- Subscription billing integration.

## Out of Scope (Initial MVP)
- Advanced enterprise controls (SSO/SAML/SCIM).
- Complex workflow automation rules.
- Deep analytics/reporting suite.
- Multi-region or on-prem deployment support.

## Milestone Mapping
- **A**: Refactor + architecture cleanup + backend-ready boundaries.
- **B**: Auth + collaboration roles.
- **C**: Plans + payment integration.
- **D**: Admin portal for roles/subscriptions operations.

## Acceptance Baseline
- Stable modular frontend architecture.
- Authenticated user can create/manage projects and tasks.
- Shared users are restricted by assigned role.
- Plan gating and billing status impact features correctly.
- Admin can adjust roles/subscriptions with auditability.

## Stage Updates
### Stage Update - A1
- Changes: Defined MVP boundaries and milestone mapping.
- Why: Keep implementation focused and avoid uncontrolled scope expansion.
- Impact: Prompt strategy can reference explicit in/out scope.
- Follow-ups: Update per stage when scope decisions change.

### Stage Update - B6
- Changes: Local project sharing (invite / role update / remove / transfer, last-owner rule) is now in the frontend domain; email delivery and remote membership APIs remain out of current MVP runtime.
- Why: Close Milestone B collaboration basics without expanding into billing or enterprise SSO.
- Impact: Shared users are restricted by assigned ProjectRole; invite is in-memory until the backend lands.
- Follow-ups: Milestone C plan gating; remote invite transport.
