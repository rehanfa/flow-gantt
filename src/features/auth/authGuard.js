import { isSessionAuthenticated } from "../../domain/services/authService.js";

export function isAuthenticatedSession(session) {
  return isSessionAuthenticated(session);
}

/**
 * Shell access is denied while bootstrap is loading and when the session is not authenticated.
 */
export function canAccessProtectedShell(session, status) {
  if (status === "loading") return false;
  return isAuthenticatedSession(session);
}
