import { permissionDeniedTitle } from "./permissionDeniedTitle.js";

/**
 * Presentation helper for hybrid RBAC UI.
 * - mode "hide": return { hidden: true } when denied
 * - mode "disable": return disabled + title when denied
 */
export function guardedProps({ allowed, mode = "disable", actionLabel }) {
  if (allowed) return { hidden: false, disabled: false, title: undefined };
  if (mode === "hide") return { hidden: true, disabled: true, title: undefined };
  return {
    hidden: false,
    disabled: true,
    title: permissionDeniedTitle(actionLabel),
  };
}
