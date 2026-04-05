import { buildAnonymousSession, normalizeSession } from "../../domain/services/authService.js";

function futureIsoDate(minutesFromNow) {
  return new Date(Date.now() + minutesFromNow * 60 * 1000).toISOString();
}

function buildLocalSession(user) {
  return normalizeSession({
    authenticated: true,
    user,
    accessToken: "local-access-token",
    refreshToken: "local-refresh-token",
    issuedAt: new Date().toISOString(),
    expiresAt: futureIsoDate(60),
    refreshExpiresAt: futureIsoDate(24 * 60),
    canRefresh: true,
  });
}

function buildLocalUser(payload, defaults) {
  return {
    id: payload?.userId ?? defaults.id,
    email: payload?.email ?? defaults.email,
    name: payload?.name ?? payload?.fullName ?? defaults.name,
    avatarUrl: payload?.avatarUrl ?? null,
    provider: defaults.provider,
    roles: payload?.roles ?? ["owner"],
  };
}

export function createLocalAuthAdapter(options = {}) {
  let currentSession = options.initialSession
    ? normalizeSession(options.initialSession)
    : buildAnonymousSession({ reason: "local_adapter_default" });

  return {
    async signUpWithEmail(payload = {}) {
      currentSession = buildLocalSession(
        buildLocalUser(payload, {
          id: "local-user-signup",
          email: "local.user@example.com",
          name: "Local User",
          provider: "password",
        })
      );
      return currentSession;
    },
    async signInWithEmail(payload = {}) {
      currentSession = buildLocalSession(
        buildLocalUser(payload, {
          id: "local-user-password",
          email: "local.user@example.com",
          name: "Local User",
          provider: "password",
        })
      );
      return currentSession;
    },
    async signInWithGoogle(payload = {}) {
      currentSession = buildLocalSession(
        buildLocalUser(payload?.profile ?? payload, {
          id: "local-user-google",
          email: "local.google@example.com",
          name: "Local Google User",
          provider: "google",
        })
      );
      return currentSession;
    },
    async signOut() {
      currentSession = buildAnonymousSession({ reason: "local_sign_out" });
      return currentSession;
    },
    async getSession() {
      return currentSession;
    },
    async refreshSession() {
      if (!currentSession?.canRefresh || !currentSession?.user) return currentSession;
      currentSession = normalizeSession({
        ...currentSession,
        issuedAt: new Date().toISOString(),
        expiresAt: futureIsoDate(60),
      });
      return currentSession;
    },
  };
}
