import { useAuth } from "../../hooks/contexts.js";
import { resolveProjectRole } from "../../domain/policy/resolveProjectRole.js";

/** Resolve collaboration ProjectRole for the current session on a project (or global session fallback). */
export function useProjectRole(project) {
  const auth = useAuth();
  return resolveProjectRole({ session: auth?.session, project });
}
