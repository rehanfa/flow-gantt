import { AuthorizationError } from "../../domain/policy/rbacPolicy.js";
import { MembershipError } from "../../domain/services/membershipService.js";

/** Run a mutating domain call; on FORBIDDEN / membership validation invoke onForbidden and return null. */
export function runAuthorized(fn, onForbidden) {
  try {
    return fn();
  } catch (err) {
    if (err instanceof AuthorizationError || err instanceof MembershipError) {
      onForbidden?.(err);
      return null;
    }
    throw err;
  }
}
