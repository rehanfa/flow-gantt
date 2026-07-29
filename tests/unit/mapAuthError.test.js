import { describe, expect, it } from "vitest";
import { AuthHttpError } from "../../src/services/auth/createAuthClient.js";
import { mapAuthError } from "../../src/features/auth/mapAuthError.js";

describe("mapAuthError", () => {
  it("maps 401 to invalid credentials copy", () => {
    const mapped = mapAuthError(new AuthHttpError("nope", { status: 401, code: "UNAUTHORIZED" }));
    expect(mapped.status).toBe(401);
    expect(mapped.message).toMatch(/Invalid credentials/i);
  });

  it("maps 403 to permission copy", () => {
    const mapped = mapAuthError(new AuthHttpError("forbidden", { status: 403 }));
    expect(mapped.status).toBe(403);
    expect(mapped.message).toMatch(/permission/i);
  });

  it("maps 429 with retryAfterSeconds and requestId", () => {
    const mapped = mapAuthError(
      new AuthHttpError("slow down", {
        status: 429,
        code: "RATE_LIMIT_EXCEEDED",
        requestId: "req-123",
        retryAfterSeconds: 12,
      })
    );
    expect(mapped.status).toBe(429);
    expect(mapped.retryAfterSeconds).toBe(12);
    expect(mapped.requestId).toBe("req-123");
    expect(mapped.message).toMatch(/Too many sign-in attempts/i);
    expect(mapped.message).toMatch(/12 seconds/i);
    expect(mapped.message).toMatch(/ref: req-123/);
  });

  it("falls back to a generic message for unknown errors", () => {
    const mapped = mapAuthError(new Error("boom"));
    expect(mapped.status).toBeNull();
    expect(mapped.message).toBe("boom");
  });

  it("uses generic copy when AuthHttpError message is status boilerplate", () => {
    const mapped = mapAuthError(
      new AuthHttpError("Auth request failed with status 500", { status: 500 })
    );
    expect(mapped.message).toMatch(/Something went wrong during authentication/i);
  });
});
