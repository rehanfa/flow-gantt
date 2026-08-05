import { describe, expect, it } from "vitest";
import { buildAnonymousSession, normalizeSession } from "../../src/domain/services/authService.js";
import { canAccessProtectedShell, isAuthenticatedSession } from "../../src/features/auth/authGuard.js";

describe("authGuard", () => {
  it("detects authenticated sessions", () => {
    const session = normalizeSession({
      authenticated: true,
      user: { id: "u1", email: "a@b.com" },
      accessToken: "t",
      expiresAt: new Date(Date.now() + 60_000).toISOString(),
    });
    expect(isAuthenticatedSession(session)).toBe(true);
    expect(isAuthenticatedSession(buildAnonymousSession())).toBe(false);
  });

  it("denies shell access while loading", () => {
    const session = normalizeSession({
      authenticated: true,
      user: { id: "u1", email: "a@b.com" },
      accessToken: "t",
      expiresAt: new Date(Date.now() + 60_000).toISOString(),
    });
    expect(canAccessProtectedShell(session, "loading")).toBe(false);
  });

  it("allows shell access only when authenticated and not loading", () => {
    const session = normalizeSession({
      authenticated: true,
      user: { id: "u1", email: "a@b.com" },
      accessToken: "t",
      expiresAt: new Date(Date.now() + 60_000).toISOString(),
    });
    expect(canAccessProtectedShell(session, "authenticated")).toBe(true);
    expect(canAccessProtectedShell(buildAnonymousSession(), "anonymous")).toBe(false);
  });
});
