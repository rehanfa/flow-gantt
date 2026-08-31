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
  - `refreshSession()`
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
- **MembershipService** (local domain: `membershipService`)
  - `inviteUser(projectId, payload)` — payload `{ email, role }`; local adapter does not send email
  - `listMembers(projectId)` — returns `project.memberships`
  - `updateRole(projectId, userId|email, role)`
  - `removeMembership(projectId, userId|email)`
  - `transferOwnership(projectId, target, actor)` — promote target to owner, demote actor to editor
- **BillingService** (planned)
  - `getEntitlements()`
  - `startCheckout(payload)`
  - `getSubscriptionStatus()`

## Auth Contract (B1)

### Frontend service boundary
- `AuthService` remains the UI-facing contract.
- The frontend now supports two adapters behind that contract:
  - `local`: in-memory stub behavior used by default while auth UI/backend rollout is incomplete.
  - `remote`: Spring-ready fetch adapter targeting `/v1/auth/*` endpoints.
- Transport details stay inside `src/services/auth`; UI should consume normalized session DTOs only.

### Session DTO
```json
{
  "status": "anonymous | authenticated | expired",
  "authenticated": true,
  "user": {
    "id": "u_123",
    "email": "user@example.com",
    "name": "User Name",
    "avatarUrl": "https://...",
    "provider": "password | google",
    "roles": ["owner"]
  },
  "accessToken": "optional-access-token",
  "refreshToken": "optional-refresh-token",
  "issuedAt": "2026-04-05T10:00:00.000Z",
  "expiresAt": "2026-04-05T11:00:00.000Z",
  "refreshExpiresAt": "2026-04-12T10:00:00.000Z",
  "canRefresh": true,
  "refreshPending": false
}
```

### Session lifecycle semantics
- `getSession()` always returns the normalized session DTO, not raw transport payloads.
- If the current session is close to expiry and `canRefresh` is true, the frontend service may call `refreshSession()` before returning the final session.
- If the session is expired and refresh is unavailable or fails, the normalized result becomes `status: anonymous` or `status: expired` depending on the adapter response path; UI code should treat both as unauthenticated.
- `signOut()` returns the normalized anonymous session after backend/logout completion.

### Planned Spring endpoint mapping
- `POST /v1/auth/signup`
- `POST /v1/auth/login`
- `POST /v1/auth/google`
- `POST /v1/auth/logout`
- `GET /v1/auth/session`
- `POST /v1/auth/refresh`

### Payload notes
- Email auth requests should accept a body containing at least `email` and `password`; signup may additionally include `name`.
- Google auth may accept either an OAuth `code` or provider token payload; the frontend seam intentionally hides that transport choice from the rest of the app.
- Backend responses may wrap the session as `{ "session": ... }` or return the session DTO directly; the remote adapter normalizes both forms.

## Error Contract (Planned)
- Standard envelope:
  - `code` (machine-readable)
  - `message` (user-readable)
  - `details` (optional)
  - `requestId` (optional)
- Rate limit response (throttling contract):
  - `status`: `429`
  - `code`: `RATE_LIMIT_EXCEEDED`
  - `message`: human-readable retry guidance
  - `details.retryAfterSeconds` (optional; mirrors `Retry-After` when both are present)
  - `requestId` (**required** in production for every `429`, same as other server errors)
- Header expectations:
  - `Retry-After` on every `429` (seconds integer preferred for clients; HTTP-date allowed per RFC 7231)
  - Clients should prefer `Retry-After` for backoff; body `details.retryAfterSeconds` is a convenience duplicate when present
- Correlation:
  - The same `requestId` value must appear in response JSON and in server access/error logs for that request (Kotlin Spring Boot middleware should set/propagate early in the filter chain)

## Versioning Notes
- Start with `/v1` namespace.
- Any breaking changes require doc updates here and in `decision-log.md`.

## Rate Limiting (Planned — B0 baseline)

### Ownership (initial backend rollout)
- **Primary enforcement:** Kotlin **Spring Boot** application middleware — a servlet **`Filter`** and/or **`HandlerInterceptor`** (or equivalent once-per-request hook) that classifies the route, resolves limiter keys, and rejects over-limit requests before controller work.
- **Deferred (not part of B0):** Edge/gateway or reverse-proxy rate limiting. It may be layered later for defense in depth; B0 does not specify or require it.

### Endpoint tiers (policy buckets)
Limits are defined **per tier** (separate buckets/counters), not only per route:
- **Auth** — signup, login, logout, password reset, token refresh, OAuth callback/exchange: **strict** (lowest sustained rate; tight burst); abuse-sensitive.
- **Mutation** — create/update/delete/reorder and other non-idempotent writes: **medium** (lower than reads).
- **Read** — list/get/search/metadata and idempotent GETs: **higher sustained** throughput with **moderate** burst tolerance.
- **Billing / admin-sensitive** — checkout/session creation, billing webhooks, entitlements/subscription reads that drive money decisions, admin or role-escalation operations: **strict**; treat as fraud/abuse-critical alongside monitoring.

### Limiter keys / dimensions
Resolution order is implementation-defined but must be **documented per environment**; typical dimensions:
- **`userId`** (or principal subject) for authenticated traffic — primary bucket for per-user limits.
- **`role`** where tier limits differ by role (for example stricter caps for privileged actions).
- **`apiKey`** (or hashed key id) for API-key or service-to-service calls when applicable.
- **Endpoint pattern** — mapping from path/template (for example `/v1/auth/**`, `/v1/billing/**`) to tier and optional per-route overrides.
- **IP fallback** — for unauthenticated requests or when identity is unknown; use **client IP** behind trusted `X-Forwarded-For` handling; conservative limits to prevent shared-egress abuse.

### Numeric limits (ranges — follow-up to tighten)
Exact numbers depend on traffic and infrastructure; until measured, use **ranges** and replace with concrete values per environment:
- **Auth:** roughly **5–30** requests / minute per composite key (IP + identifier where available); tune down for `login`/`reset` if needed.
- **Mutation:** roughly **60–300** requests / minute per authenticated user (project/task scope may subdivide later).
- **Read:** roughly **300–1200** requests / minute per authenticated user (health/public read may use separate buckets).
- **Billing / admin-sensitive:** roughly **30–120** requests / minute per user or per api-key identity as appropriate; webhooks may use **per-source** IP + signature validation outside pure rate limits.

**Follow-ups:** Replace ranges with agreed production defaults; add per-plan tuning in Milestone C where product requires it.

### Release gate (auth / billing production readiness)
Before public production cutover for **authentication** or **billing** routes:
- Tiered Spring middleware rate limiting is **enabled** for all exposed auth and billing-class endpoints.
- **`429`** responses include **`Retry-After`** and a **`requestId`** in the JSON body (and structured logs).
- Operational visibility exists for elevated **`429`** rates on auth/billing tiers (metrics/dashboards or log queries — exact tooling TBD).

### Plan-aware tuning
- Milestone C introduces per-plan policy tuning after base enforcement exists.

## RBAC Capability Contract (B4)

Frontend domain policy owns stable capability names (Spring should enforce the same strings later):

| Capability | owner | editor | viewer |
|---|---|---|---|
| `project.read` | yes | yes | yes |
| `project.create` | yes | yes | no |
| `project.update` | yes | yes | no |
| `project.delete` | yes | no | no |
| `task.create` / `task.update` / `task.delete` / `task.reorder` | yes | yes | no |
| `settings.manage` | yes | yes | no |
| `member.manage` | yes | no | no |
| `csv.import` | yes | yes | no |
| `csv.export` | yes | yes | yes |

- Collaboration roles: `owner` | `editor` | `viewer` (not Member display labels).
- Forbidden mutations throw `AuthorizationError` with `code: "FORBIDDEN"`.
- Role resolution: `project.memberships` → `session.user.roles` → `viewer`.
- UI hide/disable is a client presentation concern (**DEC-026**); transport/services still enforce via `FORBIDDEN` / `assertCapability`.

## Stage Updates
### Stage Update - A1
- Changes: Established baseline API contract strategy and planned service interfaces.
- Why: Prepare frontend for backend integration in Milestone A.
- Impact: Future implementation can target stable interfaces from day one.
- Follow-ups: Add concrete request/response examples in A4.

### Stage Update - B0
- Changes: Set initial rate-limit **ownership** to Kotlin Spring Boot middleware (`Filter` / `HandlerInterceptor`); defined **endpoint tiers** (auth, mutation, read, billing/admin-sensitive); defined **limiter keys** (`userId`, `role`, `apiKey`, endpoint pattern, IP fallback); specified **429** + **`Retry-After`** + **`requestId`** throttling contract and auth/billing **release-gate** language; documented **numeric ranges** with explicit follow-ups; excluded edge-gateway enforcement from this baseline.
- Why: Provide an implementation-ready policy for the first backend rollout without changing the frontend or adding proxy configuration in this stage.
- Impact: Backend implementers can wire bucketed limits and consistent error responses; product can gate production auth/billing on documented criteria.
- Follow-ups: Replace limit ranges with environment-specific values; add optional edge limiting later; align Milestone C plan-aware tuning with the same tier/key model.

### Stage Update - B1
- Changes: Promoted `AuthService` from planned surface to an implemented frontend seam, added `refreshSession()`, defined the normalized session DTO, documented expiry/refresh behavior, and mapped the remote adapter to planned Spring `/v1/auth/*` endpoints.
- Why: The frontend needs a stable auth contract before route guards or auth UI can safely consume backend behavior.
- Impact: B2 can build flows against a single normalized session model instead of mixing UI code with transport payload shapes or adapter-specific edge cases.
- Follow-ups: Confirm final Spring request/response payload fields once the backend controller contract is ready, then add concrete examples here.

### Stage Update - B2
- Changes: Documented that the auth client surfaces `Retry-After` / `retryAfterSeconds` and `requestId` on failed auth responses for UI mapping; no endpoint path changes.
- Why: Auth modal error handling needs a stable place to read rate-limit metadata without parsing raw `Response` objects in views.
- Impact: `mapAuthError` can show backoff guidance for `429` while keeping transport details inside `createAuthClient`.
- Follow-ups: Add concrete signup/login/google request/response examples once Spring controllers land.

### Stage Update - B3
- Changes: No auth endpoint contract changes; noted that frontend shell protection is independent of transport and that local-adapter session persistence is a client-only restore aid until remote session cookies/endpoints are live.
- Why: Keep API contracts stable while B3 enforces shell access in the SPA.
- Impact: Backend session endpoint remains the restore source for remote mode (`GET /v1/auth/session`).
- Follow-ups: Add concrete session restore examples when Spring auth controllers land.

### Stage Update - B4
- Changes: Documented the owner/editor/viewer capability matrix and `FORBIDDEN` authorization error contract as the seed for Spring role enforcement; clarified ProjectRole vs Member.role labels.
- Why: Backend and frontend must share stable capability names before invite/UI enforcement stages.
- Impact: Spring can mirror the same capability strings; B5/B6 do not rename the matrix.
- Follow-ups: Add HTTP examples for forbidden mutations when remote project/task APIs land.

### Stage Update - B5
- Changes: Noted that UI hide/disable is presentation-only and does not alter the capability matrix or `FORBIDDEN` contract (**DEC-026**).
- Why: Keep transport contracts stable while client chrome lands.
- Impact: Spring can continue to mirror the same capability strings for B6+.
- Follow-ups: Add HTTP examples for forbidden mutations when remote project/task APIs land.

### Stage Update - B6
- Changes: Promoted MembershipService from planned-only to a local domain contract: `inviteUser`, `listMemberships`, `updateRole`, `removeMembership`, `transferOwnership`; documented `MembershipError` codes (`INVALID_EMAIL`, `INVALID_ROLE`, `DUPLICATE`, `LAST_OWNER`, `NOT_FOUND`) and the last-owner rule. Local invites persist on `project.memberships` only (no mail transport).
- Why: Frontend and future Spring membership endpoints need the same mutation names and error codes.
- Impact: UI and unit tests call the domain functions; remote HTTP examples remain a follow-up.
- Follow-ups: Add `/v1/projects/:id/memberships` request/response examples when Spring controllers land.
