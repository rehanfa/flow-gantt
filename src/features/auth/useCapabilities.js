import { useCallback } from "react";
import { can as canRole } from "../../domain/policy/rbacPolicy.js";
import { useProjectRole } from "./useProjectRole.js";

/** Resolve project role and check capabilities via domain `can` (UI presentation only). */
export function useCapabilities(project) {
  const role = useProjectRole(project);
  const can = useCallback((capability) => canRole(role, capability), [role]);
  return { role, can };
}
