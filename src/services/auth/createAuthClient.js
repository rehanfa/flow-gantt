function joinUrl(baseUrl, path) {
  const normalizedBase = (baseUrl || "").replace(/\/+$/, "");
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return normalizedBase ? `${normalizedBase}${normalizedPath}` : normalizedPath;
}

async function readResponseBody(response) {
  if (response.status === 204) return null;

  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    return response.json();
  }

  const text = await response.text();
  return text ? { message: text } : null;
}

export class AuthHttpError extends Error {
  constructor(message, details = {}) {
    super(message);
    this.name = "AuthHttpError";
    this.status = details.status ?? 500;
    this.code = details.code ?? null;
    this.details = details.details ?? null;
    this.requestId = details.requestId ?? null;
    this.retryAfter = details.retryAfter ?? null;
    this.retryAfterSeconds = details.retryAfterSeconds ?? null;
  }
}

export function createAuthClient(options = {}) {
  const baseUrl = options.baseUrl ?? "";
  const fetchImpl = options.fetchImpl ?? globalThis.fetch;

  if (typeof fetchImpl !== "function") {
    throw new Error("createAuthClient requires a fetch implementation");
  }

  return {
    async request(path, requestOptions = {}) {
      const headers = {
        Accept: "application/json",
        ...(requestOptions.body ? { "Content-Type": "application/json" } : {}),
        ...(requestOptions.headers || {}),
      };

      const response = await fetchImpl(joinUrl(baseUrl, path), {
        method: requestOptions.method ?? "GET",
        headers,
        body: requestOptions.body ? JSON.stringify(requestOptions.body) : undefined,
        credentials: requestOptions.credentials ?? "include",
        signal: requestOptions.signal,
      });

      const responseBody = await readResponseBody(response);
      if (!response.ok) {
        const retryAfterHeader = response.headers.get("Retry-After");
        const retryAfterSecondsFromBody = responseBody?.details?.retryAfterSeconds;
        const retryAfterSeconds =
          typeof retryAfterSecondsFromBody === "number"
            ? retryAfterSecondsFromBody
            : typeof retryAfterHeader === "string" && /^\d+$/.test(retryAfterHeader.trim())
              ? Number(retryAfterHeader.trim())
              : null;

        throw new AuthHttpError(
          responseBody?.message || `Auth request failed with status ${response.status}`,
          {
            status: response.status,
            code: responseBody?.code,
            details: responseBody?.details,
            requestId: responseBody?.requestId,
            retryAfter: retryAfterHeader,
            retryAfterSeconds,
          }
        );
      }

      return responseBody;
    },
  };
}
