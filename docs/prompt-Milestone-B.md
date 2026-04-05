# Milestone B Stage Prompts

Use these prompts stage-by-stage for Milestone B (Access control).  
They follow the structure in `docs/prompt-template.md` and are aligned to:
- Frontend app in this repo.
- Planned backend stack: Kotlin Spring Boot + MongoDB Atlas (free tier initially).
- Rate limiting strategy: Spring middleware first (`filter/interceptor`), edge layer optional later.

## Recommended Model By Stage
- B0: Composer 2 Fast (docs-only policy shaping and quick iteration).
- B1: GPT-5.4 (contract boundaries and adapter seam design quality).
- B2: Sonnet 4.6 (auth UI flow implementation and error-path handling).
- B3: GPT-5.4 (route/session guard correctness and edge-case control flow).
- B4: Opus 4.6 (high-risk RBAC policy correctness and enforcement review).
- B5: GPT-5.3 Codex (broad UI capability wiring and consistency passes).
- B6: Opus 4.6 (hardening, final audit depth, and closure quality).

Fallback guidance:
- Use Composer 2 Fast for quick fix/build/lint loops after the stage's core design is locked.

## Recommended Order
- B0 Spring middleware rate-limit baseline (docs/policy only).
- B1 auth contracts and backend integration seam.
- B2 signup/login/Google flows.
- B3 protected routes and session restore.
- B4 RBAC policy and capability matrix.
- B5 UI capability enforcement and read-only behavior.
- B6 collaboration permissions hardening and milestone closure.

---

## Prompt - B0

```text
Stage: B0 - Spring middleware rate-limit baseline (docs only)

You are working in an iterative delivery process with living documentation.

Before coding:
1) Read and align with these docs (create only if missing):
   - docs/product-overview.md
   - docs/architecture.md
   - docs/domain-model.md
   - docs/api-contracts.md
   - docs/mvp-scope.md
   - docs/roadmap-and-phases.md
   - docs/decision-log.md
   - docs/testing-strategy.md
2) Summarize assumptions in 5 bullets.
3) If docs are stale or conflicting, update docs first and explain why.

Scope for this stage:
- Set rate-limit ownership to Spring Boot middleware (`filter/interceptor`) for initial backend rollout.
- Define endpoint tiers: auth, mutation, read, billing/admin-sensitive.
- Define limiter keys/dimensions: `userId`, `role`, `apiKey`, endpoint pattern, IP fallback.
- Define throttling contract: `429`, `Retry-After`, and `requestId` behavior.
- Add release-gate language for auth/billing production readiness.

Constraints:
- Do not expand scope beyond this stage.
- Docs-only stage (no runtime code changes).
- Do not add edge-gateway rate limiting in this stage.
- Keep changes small and reviewable.

Implementation requirements:
- Keep policy implementation-ready for Kotlin Spring Boot middleware.
- If uncertain about numeric limits, define ranges and explicitly mark follow-ups.
- Keep frontend behavior unchanged.

Documentation requirements (same PR/stage):
- Update only affected docs:
  - docs/api-contracts.md
  - docs/roadmap-and-phases.md
  - docs/decision-log.md
  - docs/testing-strategy.md
- In each touched doc, add:
  - "Stage Update - B0"
  - Changes / Why / Impact / Follow-ups

Final output format:
1) Scope completed (what was done)
2) Files changed
3) Docs updated
4) Validation results (lint/build/tests)
5) Risks or open questions
6) Next recommended stage
```

---

## Prompt - B1

```text
Stage: B1 - Auth contracts and backend integration seam

You are working in an iterative delivery process with living documentation.

Before coding:
1) Read and align with these docs (create only if missing):
   - docs/product-overview.md
   - docs/architecture.md
   - docs/domain-model.md
   - docs/api-contracts.md
   - docs/mvp-scope.md
   - docs/roadmap-and-phases.md
   - docs/decision-log.md
   - docs/testing-strategy.md
2) Summarize assumptions in 5 bullets.
3) If docs are stale or conflicting, update docs first and explain why.

Scope for this stage:
- Define/implement `AuthService` contract and adapter seam for local and remote backends.
- Define session DTOs and token/session lifecycle contract (`getSession`, refresh/expiry semantics).
- Add frontend auth client scaffolding to consume Spring endpoints when available.
- Keep current app behavior stable while introducing seam boundaries.

Constraints:
- Do not expand scope beyond this stage.
- No full auth UI journey in this stage.
- Keep changes small and reviewable.
- Preserve existing UX unless explicitly requested.

Implementation requirements:
- Implement in batches.
- After each batch, run lint/build checks and fix issues.
- Keep transport details isolated behind adapter interfaces.
- If backend repo is separate, update contracts/docs in this repo and stub adapter behavior cleanly.

Documentation requirements (same PR/stage):
- Update only affected docs:
  - docs/architecture.md
  - docs/domain-model.md
  - docs/api-contracts.md
  - docs/roadmap-and-phases.md
  - docs/decision-log.md
  - docs/testing-strategy.md
- In each touched doc, add:
  - "Stage Update - B1"
  - Changes / Why / Impact / Follow-ups

Final output format:
1) Scope completed (what was done)
2) Files changed
3) Docs updated
4) Validation results (lint/build/tests)
5) Risks or open questions
6) Next recommended stage
```

---

## Prompt - B2

```text
Stage: B2 - Signup/login/Google flows

You are working in an iterative delivery process with living documentation.

Before coding:
1) Read and align with these docs (create only if missing):
   - docs/product-overview.md
   - docs/architecture.md
   - docs/domain-model.md
   - docs/api-contracts.md
   - docs/mvp-scope.md
   - docs/roadmap-and-phases.md
   - docs/decision-log.md
   - docs/testing-strategy.md
2) Summarize assumptions in 5 bullets.
3) If docs are stale or conflicting, update docs first and explain why.

Scope for this stage:
- Implement signup/login UI flows using B1 auth contracts.
- Implement Google sign-in entry flow through adapter boundaries.
- Add session start/logout pathways and consistent loading/error/success states.
- Add defensive handling for `401/403/429` auth-related responses.

Constraints:
- Do not expand scope beyond this stage.
- Do not implement RBAC policy matrix yet.
- Keep changes small and reviewable.
- Preserve existing UX unless explicitly requested.

Implementation requirements:
- Implement in batches.
- After each batch, run lint/build checks and fix issues.
- Add/extend smoke coverage for signup, login, logout, and basic error handling.
- Keep backend transport assumptions documented, not hard-coded across views.

Documentation requirements (same PR/stage):
- Update only affected docs:
  - docs/architecture.md
  - docs/domain-model.md
  - docs/api-contracts.md
  - docs/mvp-scope.md (if scope wording changes)
  - docs/roadmap-and-phases.md
  - docs/decision-log.md
  - docs/testing-strategy.md
- In each touched doc, add:
  - "Stage Update - B2"
  - Changes / Why / Impact / Follow-ups

Final output format:
1) Scope completed (what was done)
2) Files changed
3) Docs updated
4) Validation results (lint/build/tests)
5) Risks or open questions
6) Next recommended stage
```

---

## Prompt - B3

```text
Stage: B3 - Protected routes and session restore

You are working in an iterative delivery process with living documentation.

Before coding:
1) Read and align with these docs (create only if missing):
   - docs/product-overview.md
   - docs/architecture.md
   - docs/domain-model.md
   - docs/api-contracts.md
   - docs/mvp-scope.md
   - docs/roadmap-and-phases.md
   - docs/decision-log.md
   - docs/testing-strategy.md
2) Summarize assumptions in 5 bullets.
3) If docs are stale or conflicting, update docs first and explain why.

Scope for this stage:
- Add route-level guards for authenticated/unauthenticated access.
- Implement session bootstrap/restore behavior on app start.
- Add redirect handling (return-to path after login, fallback route if unauthorized).
- Ensure logout clears route-protected state consistently.

Constraints:
- Do not expand scope beyond this stage.
- Do not implement RBAC capability matrix yet.
- Keep changes small and reviewable.
- Preserve existing UX unless explicitly requested.

Implementation requirements:
- Implement in batches.
- After each batch, run lint/build checks and fix issues.
- Add smoke checks for route guards, redirects, and session restore edge cases.
- Keep auth guard logic centralized and reusable.

Documentation requirements (same PR/stage):
- Update only affected docs:
  - docs/architecture.md
  - docs/domain-model.md
  - docs/api-contracts.md
  - docs/roadmap-and-phases.md
  - docs/decision-log.md
  - docs/testing-strategy.md
- In each touched doc, add:
  - "Stage Update - B3"
  - Changes / Why / Impact / Follow-ups

Final output format:
1) Scope completed (what was done)
2) Files changed
3) Docs updated
4) Validation results (lint/build/tests)
5) Risks or open questions
6) Next recommended stage
```

---

## Prompt - B4

```text
Stage: B4 - RBAC policy and capability matrix

You are working in an iterative delivery process with living documentation.

Before coding:
1) Read and align with these docs (create only if missing):
   - docs/product-overview.md
   - docs/architecture.md
   - docs/domain-model.md
   - docs/api-contracts.md
   - docs/mvp-scope.md
   - docs/roadmap-and-phases.md
   - docs/decision-log.md
   - docs/testing-strategy.md
2) Summarize assumptions in 5 bullets.
3) If docs are stale or conflicting, update docs first and explain why.

Scope for this stage:
- Define owner/editor/viewer capability matrix in domain policy modules.
- Enforce authorization in service operations (UI checks are not sufficient).
- Add shared authorization helpers/guards to avoid duplicated policy logic.
- Align policy contracts with backend expectations for Spring role enforcement.

Constraints:
- Do not expand scope beyond this stage.
- Keep monetization/entitlement gating out of this stage (Milestone C).
- Keep changes small and reviewable.
- Preserve existing UX unless explicitly requested.

Implementation requirements:
- Implement in batches.
- After each batch, run lint/build checks and fix issues.
- Add unit tests for policy decisions and service-level authorization checks.
- Keep role/capability names stable once documented.

Documentation requirements (same PR/stage):
- Update only affected docs:
  - docs/architecture.md
  - docs/domain-model.md
  - docs/api-contracts.md
  - docs/roadmap-and-phases.md
  - docs/decision-log.md
  - docs/testing-strategy.md
- In each touched doc, add:
  - "Stage Update - B4"
  - Changes / Why / Impact / Follow-ups

Final output format:
1) Scope completed (what was done)
2) Files changed
3) Docs updated
4) Validation results (lint/build/tests)
5) Risks or open questions
6) Next recommended stage
```

---

## Prompt - B5

```text
Stage: B5 - UI capability enforcement

You are working in an iterative delivery process with living documentation.

Before coding:
1) Read and align with these docs (create only if missing):
   - docs/product-overview.md
   - docs/architecture.md
   - docs/domain-model.md
   - docs/api-contracts.md
   - docs/mvp-scope.md
   - docs/roadmap-and-phases.md
   - docs/decision-log.md
   - docs/testing-strategy.md
2) Summarize assumptions in 5 bullets.
3) If docs are stale or conflicting, update docs first and explain why.

Scope for this stage:
- Apply RBAC capabilities to all visible actions (hide/disable/guard consistently).
- Ensure read-only behavior is consistent across tasks, gantt, split, members, and settings.
- Add clear UX feedback for blocked actions.
- Keep service-side authorization (B4) as the source of truth.

Constraints:
- Do not expand scope beyond this stage.
- Do not introduce plan/subscription gating here.
- Keep changes small and reviewable.
- Preserve existing UX unless explicitly requested.

Implementation requirements:
- Implement in batches.
- After each batch, run lint/build checks and fix issues.
- Extend smoke tests for editor/viewer restrictions and blocked-action messaging.
- Verify no unauthorized write operation can be triggered from UI shortcuts.

Documentation requirements (same PR/stage):
- Update only affected docs:
  - docs/architecture.md
  - docs/domain-model.md
  - docs/api-contracts.md
  - docs/roadmap-and-phases.md
  - docs/decision-log.md
  - docs/testing-strategy.md
- In each touched doc, add:
  - "Stage Update - B5"
  - Changes / Why / Impact / Follow-ups

Final output format:
1) Scope completed (what was done)
2) Files changed
3) Docs updated
4) Validation results (lint/build/tests)
5) Risks or open questions
6) Next recommended stage
```

---

## Prompt - B6

```text
Stage: B6 - Collaboration permissions hardening

You are working in an iterative delivery process with living documentation.

Before coding:
1) Read and align with these docs (create only if missing):
   - docs/product-overview.md
   - docs/architecture.md
   - docs/domain-model.md
   - docs/api-contracts.md
   - docs/mvp-scope.md
   - docs/roadmap-and-phases.md
   - docs/decision-log.md
   - docs/testing-strategy.md
2) Summarize assumptions in 5 bullets.
3) If docs are stale or conflicting, update docs first and explain why.

Scope for this stage:
- Finalize collaboration role operations (invite, role update, remove, transfer constraints if required).
- Resolve remaining auth/RBAC edge cases across views and service boundaries.
- Harden validation and error handling for permissions and session edge cases.
- Complete Milestone B coverage and closure checklist.

Constraints:
- Do not expand scope beyond this stage.
- Keep plan/subscription gating out of this stage (Milestone C).
- Keep changes small and reviewable.
- Preserve existing UX unless explicitly requested.

Implementation requirements:
- Implement in batches.
- After each batch, run lint/build checks and fix issues.
- Run full milestone validation (`unit` + `smoke`) and document residual risks.
- Confirm B-stage readiness criteria before closing the stage.

Documentation requirements (same PR/stage):
- Update only affected docs:
  - docs/architecture.md
  - docs/domain-model.md
  - docs/api-contracts.md
  - docs/mvp-scope.md (if milestone wording changes)
  - docs/roadmap-and-phases.md
  - docs/decision-log.md
  - docs/testing-strategy.md
- In each touched doc, add:
  - "Stage Update - B6"
  - Changes / Why / Impact / Follow-ups

Final output format:
1) Scope completed (what was done)
2) Files changed
3) Docs updated
4) Validation results (lint/build/tests)
5) Risks or open questions
6) Next recommended stage
```
