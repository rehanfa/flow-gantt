import { AuthorizationError } from "../../domain/policy/rbacPolicy.js";

/** Run a mutating domain call; on FORBIDDEN invoke onForbidden and return null. */
export function runAuthorized(fn, onForbidden) {
  try {
    return fn();
  } catch (err) {
    if (err instanceof AuthorizationError) {
      onForbidden?.(err);
      return null;
    }
    throw err;
  }
}
