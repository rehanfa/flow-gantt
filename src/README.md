# Source Skeleton

This `src/` directory is the target home for the modularized frontend during Milestone A.

Current runtime still uses root-level `main.jsx` and `gantt-app.jsx` to avoid behavior changes in A1.

Planned migration:
- `app/` for app shell and provider composition
- `components/` for shared UI primitives
- `features/` for feature-specific views and flows
- `hooks/` for reusable React hooks
- `domain/` for pure business logic
- `services/` for API/repository boundaries
