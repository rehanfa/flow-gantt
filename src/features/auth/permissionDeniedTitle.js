/** Short tooltip when a control is disabled due to RBAC. */
export function permissionDeniedTitle(actionLabel = "do this") {
  return `You don't have permission to ${actionLabel}.`;
}
