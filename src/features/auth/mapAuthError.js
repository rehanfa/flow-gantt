import { AuthHttpError } from "../../services/auth/createAuthClient.js";

function resolveRetryAfterSeconds(error) {
  if (typeof error?.retryAfterSeconds === "number" && !Number.isNaN(error.retryAfterSeconds)) {
    return error.retryAfterSeconds;
  }
  const fromDetails = error?.details?.retryAfterSeconds;
  if (typeof fromDetails === "number" && !Number.isNaN(fromDetails)) {
    return fromDetails;
  }
  if (typeof error?.retryAfter === "string" && /^\d+$/.test(error.retryAfter.trim())) {
    return Number(error.retryAfter.trim());
  }
  return null;
}

/**
 * Map auth/transport failures to a stable UI-facing message.
 * Prefers AuthHttpError status codes; falls back to generic copy.
 */
export function mapAuthError(error) {
  const status = error instanceof AuthHttpError ? error.status : error?.status ?? null;
  const requestId = error?.requestId ?? null;
  const retryAfterSeconds = resolveRetryAfterSeconds(error);
  const requestSuffix = requestId ? ` (ref: ${requestId})` : "";

  if (status === 401) {
    return {
      status,
      code: error?.code ?? "UNAUTHORIZED",
      message: "Invalid credentials or session. Check your email and password and try again.",
      requestId,
      retryAfterSeconds,
    };
  }

  if (status === 403) {
    return {
      status,
      code: error?.code ?? "FORBIDDEN",
      message: "You do not have permission to complete this sign-in action.",
      requestId,
      retryAfterSeconds,
    };
  }

  if (status === 429) {
    const waitHint =
      retryAfterSeconds != null
        ? ` Try again in about ${retryAfterSeconds} second${retryAfterSeconds === 1 ? "" : "s"}.`
        : " Please wait a moment and try again.";
    return {
      status,
      code: error?.code ?? "RATE_LIMIT_EXCEEDED",
      message: `Too many sign-in attempts.${waitHint}${requestSuffix}`,
      requestId,
      retryAfterSeconds,
    };
  }

  const fallbackMessage =
    (typeof error?.message === "string" && error.message.trim() && !/^Auth request failed with status/i.test(error.message)
      ? error.message.trim()
      : null) || "Something went wrong during authentication. Please try again.";

  return {
    status,
    code: error?.code ?? "AUTH_ERROR",
    message: `${fallbackMessage}${requestSuffix}`,
    requestId,
    retryAfterSeconds,
  };
}
