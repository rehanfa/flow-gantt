# API Contracts

## Purpose
Define API-facing contracts and integration boundaries for backend adoption.

## Current State
- Frontend currently runs with in-memory state and seed data.
- No dedicated transport contracts are enforced yet.

## Contract Strategy
- Introduce stable service/repository interfaces first.
- Keep UI dependent on domain DTOs, not transport payload shapes.
- Use adapters for `local` and `remote` implementations.

## Initial Interface Surface (Planned)
- **AuthService**
  - `signUpWithEmail(payload)`
  - `signInWithEmail(payload)`
  - `signInWithGoogle(payload|code)`
  - `signOut()`
  - `getSession()`
- **ProjectService**
  - `listProjects()`
  - `getProject(projectId)`
  - `createProject(payload)`
  - `updateProject(projectId, payload)`
  - `deleteProject(projectId)`
- **TaskService**
  - `createTask(projectId, payload)`
  - `updateTask(projectId, taskId, payload)`
  - `deleteTask(projectId, taskId)`
  - `reorderTasks(projectId, payload)`
- **MembershipService**
  - `inviteUser(projectId, payload)`
  - `listMembers(projectId)`
  - `updateRole(projectId, userId, role)`
- **BillingService** (planned)
  - `getEntitlements()`
  - `startCheckout(payload)`
  - `getSubscriptionStatus()`

## Error Contract (Planned)
- Standard envelope:
  - `code` (machine-readable)
  - `message` (user-readable)
  - `details` (optional)
  - `requestId` (optional)
- Rate limit response:
  - `status`: `429`
  - `code`: `RATE_LIMIT_EXCEEDED`
  - `message`: human-readable retry guidance
  - `details.retryAfterSeconds` (optional)
  - `requestId` (required in production)
- Header expectations:
  - `Retry-After` on `429`

## Versioning Notes
- Start with `/v1` namespace.
- Any breaking changes require doc updates here and in `decision-log.md`.

## Rate Limiting (Planned)
- Enforcement ownership:
  - Backend edge (gateway/reverse proxy) plus application middleware.
- Initial endpoint tiers:
  - Auth (`signup/login/reset`): strict
  - Mutations (`create/update/delete`): medium
  - Reads (`list/get`): moderate burst tolerance
  - Billing/checkout/webhooks: strict plus abuse monitoring
- Plan-aware tuning:
  - Milestone C introduces per-plan policy tuning after base enforcement exists.

## Stage Updates
### Stage Update - A1
- Changes: Established baseline API contract strategy and planned service interfaces.
- Why: Prepare frontend for backend integration in Milestone A.
- Impact: Future implementation can target stable interfaces from day one.
- Follow-ups: Add concrete request/response examples in A4.
