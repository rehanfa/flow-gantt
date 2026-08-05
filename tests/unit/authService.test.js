import { describe, expect, it, vi } from "vitest";
import {
  buildAnonymousSession,
  createAuthService,
  isSessionAuthenticated,
  normalizeSession,
  shouldRefreshSession,
} from "../../src/domain/services/authService.js";
import { createAuthClient, AuthHttpError } from "../../src/services/auth/createAuthClient.js";
import { createLocalAuthAdapter } from "../../src/services/auth/createLocalAuthAdapter.js";
import { createRemoteAuthAdapter } from "../../src/services/auth/createRemoteAuthAdapter.js";

function createJsonResponse(body, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: {
      get(name) {
        return name.toLowerCase() === "content-type" ? "application/json" : null;
      },
    },
    async json() {
      return body;
    },
    async text() {
      return JSON.stringify(body);
    },
  };
}

describe("authService", () => {
  it("normalizes missing session data to anonymous", () => {
    expect(normalizeSession(null)).toEqual(buildAnonymousSession());
  });

  it("refreshes an expiring session through the adapter seam", async () => {
    const adapter = {
      signUpWithEmail: vi.fn(),
      signInWithEmail: vi.fn(),
      signInWithGoogle: vi.fn(),
      signOut: vi.fn(),
      getSession: vi.fn().mockResolvedValue({
        authenticated: true,
        user: { id: "u1", email: "user@example.com" },
        accessToken: "stale-token",
        refreshToken: "refresh-token",
        expiresAt: new Date(Date.now() + 10 * 1000).toISOString(),
        refreshExpiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
      }),
      refreshSession: vi.fn().mockResolvedValue({
        authenticated: true,
        user: { id: "u1", email: "user@example.com" },
        accessToken: "fresh-token",
        refreshToken: "refresh-token",
        expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
        refreshExpiresAt: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
      }),
    };

    const service = createAuthService(adapter, { refreshWindowMs: 30 * 1000 });
    const session = await service.getSession();

    expect(adapter.refreshSession).toHaveBeenCalledTimes(1);
    expect(session.accessToken).toBe("fresh-token");
    expect(isSessionAuthenticated(session)).toBe(true);
  });

  it("supports local adapter sign-in and sign-out flows", async () => {
    const memory = {
      data: new Map(),
      getItem(key) {
        return this.data.has(key) ? this.data.get(key) : null;
      },
      setItem(key, value) {
        this.data.set(key, String(value));
      },
      removeItem(key) {
        this.data.delete(key);
      },
    };
    const service = createAuthService(createLocalAuthAdapter({ storage: memory }));
    const signedIn = await service.signInWithEmail({ email: "demo@example.com", name: "Demo User" });
    const signedOut = await service.signOut();

    expect(signedIn.user.email).toBe("demo@example.com");
    expect(isSessionAuthenticated(signedIn)).toBe(true);
    expect(signedOut.status).toBe("anonymous");
  });

  it("restores a persisted local session from storage", async () => {
    const memory = {
      data: new Map(),
      getItem(key) {
        return this.data.has(key) ? this.data.get(key) : null;
      },
      setItem(key, value) {
        this.data.set(key, String(value));
      },
      removeItem(key) {
        this.data.delete(key);
      },
    };
    const first = createAuthService(createLocalAuthAdapter({ storage: memory }));
    await first.signInWithEmail({ email: "persist@example.com", name: "Persist User" });

    const second = createAuthService(createLocalAuthAdapter({ storage: memory }));
    const restored = await second.getSession();
    expect(isSessionAuthenticated(restored)).toBe(true);
    expect(restored.user.email).toBe("persist@example.com");
  });

  it("marks normalized sessions as expired when access window has passed", () => {
    const past = new Date(Date.now() - 60_000).toISOString();
    const session = normalizeSession(
      {
        authenticated: true,
        user: { id: "u1", email: "a@b.com" },
        accessToken: "t",
        expiresAt: past,
        refreshToken: "r",
        refreshExpiresAt: new Date(Date.now() + 3600_000).toISOString(),
      },
      { now: Date.now() }
    );
    expect(session.status).toBe("expired");
    expect(session.authenticated).toBe(false);
  });

  it("does not flag refresh when expiry is outside the refresh window", () => {
    const future = new Date(Date.now() + 3600_000).toISOString();
    const session = {
      canRefresh: true,
      expiresAt: future,
    };
    expect(shouldRefreshSession(session, { now: Date.now(), refreshWindowMs: 60_000 })).toBe(false);
  });

  it("refreshes via adapter when session is already expired but refresh is allowed", async () => {
    const past = new Date(Date.now() - 120_000).toISOString();
    const future = new Date(Date.now() + 3600_000).toISOString();
    const adapter = {
      signUpWithEmail: vi.fn(),
      signInWithEmail: vi.fn(),
      signInWithGoogle: vi.fn(),
      signOut: vi.fn(),
      getSession: vi.fn().mockResolvedValue({
        authenticated: true,
        user: { id: "u1", email: "user@example.com" },
        accessToken: "expired",
        refreshToken: "r1",
        expiresAt: past,
        refreshExpiresAt: new Date(Date.now() + 7200_000).toISOString(),
      }),
      refreshSession: vi.fn().mockResolvedValue({
        authenticated: true,
        user: { id: "u1", email: "user@example.com" },
        accessToken: "renewed",
        refreshToken: "r1",
        expiresAt: future,
        refreshExpiresAt: new Date(Date.now() + 7200_000).toISOString(),
      }),
    };
    const service = createAuthService(adapter);
    const session = await service.getSession();
    expect(adapter.refreshSession).toHaveBeenCalledTimes(1);
    expect(session.accessToken).toBe("renewed");
    expect(isSessionAuthenticated(session)).toBe(true);
  });
});

describe("auth adapters", () => {
  it("creates a remote auth adapter that unwraps session payloads", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(
      createJsonResponse({
        session: {
          authenticated: true,
          user: { id: "u1", email: "remote@example.com" },
          accessToken: "remote-token",
          expiresInSeconds: 3600,
        },
      })
    );

    const client = createAuthClient({ baseUrl: "https://api.example.com", fetchImpl });
    const adapter = createRemoteAuthAdapter({ client });
    const session = normalizeSession(await adapter.signInWithEmail({ email: "remote@example.com", password: "secret" }));

    expect(fetchImpl).toHaveBeenCalledWith(
      "https://api.example.com/v1/auth/login",
      expect.objectContaining({ method: "POST", credentials: "include" })
    );
    expect(session.user.email).toBe("remote@example.com");
    expect(session.status).toBe("authenticated");
  });

  it("maps remote 401 session fetches to anonymous state", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(
      createJsonResponse({ code: "UNAUTHORIZED", message: "No session" }, 401)
    );

    const client = createAuthClient({ fetchImpl });
    const adapter = createRemoteAuthAdapter({ client });
    const session = await adapter.getSession();

    expect(session.status).toBe("anonymous");
  });

  it("surfaces structured http errors for failed auth requests", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(
      createJsonResponse(
        {
          code: "INVALID_CREDENTIALS",
          message: "Invalid email or password",
          requestId: "req-123",
        },
        401
      )
    );

    const client = createAuthClient({ fetchImpl });

    await expect(client.request("/v1/auth/login", { method: "POST", body: { email: "bad@example.com" } })).rejects.toMatchObject({
      name: AuthHttpError.name,
      code: "INVALID_CREDENTIALS",
      requestId: "req-123",
      status: 401,
    });
  });
});
