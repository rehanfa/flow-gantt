import { buildAnonymousSession, isSessionAuthenticated, normalizeSession } from "../../domain/services/authService.js";
import { localIdentityFromEmail } from "../../domain/seeds/localDemoUsers.js";

export const LOCAL_SESSION_STORAGE_KEY = "ganttflow.auth.localSession";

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
  const identity = localIdentityFromEmail(payload?.email ?? defaults.email, {
    mode: defaults.authMode || "signin",
  });
  const base = identity
    ? {
        id: identity.id,
        email: identity.email,
        name: payload?.name || payload?.fullName || identity.name,
        roles: identity.roles,
      }
    : {
        id: defaults.id,
        email: payload?.email ?? defaults.email,
        name: payload?.name ?? payload?.fullName ?? defaults.name,
        roles: payload?.roles ?? ["viewer"],
      };

  return {
    id: payload?.userId ?? base.id,
    email: base.email,
    name: base.name,
    avatarUrl: payload?.avatarUrl ?? null,
    provider: defaults.provider,
    roles: payload?.roles ?? base.roles,
  };
}

function getStorage(storage) {
  if (storage) return storage;
  if (typeof sessionStorage === "undefined") return null;
  return sessionStorage;
}

function readStoredSession(storage) {
  const store = getStorage(storage);
  if (!store) return null;
  try {
    const raw = store.getItem(LOCAL_SESSION_STORAGE_KEY);
    if (!raw) return null;
    const normalized = normalizeSession(JSON.parse(raw));
    if (!isSessionAuthenticated(normalized)) return null;
    return normalized;
  } catch {
    return null;
  }
}

function persistSession(session, storage) {
  const store = getStorage(storage);
  if (!store) return;
  if (!isSessionAuthenticated(session)) {
    store.removeItem(LOCAL_SESSION_STORAGE_KEY);
    return;
  }
  store.setItem(LOCAL_SESSION_STORAGE_KEY, JSON.stringify(session));
}

function clearStoredSession(storage) {
  const store = getStorage(storage);
  if (!store) return;
  store.removeItem(LOCAL_SESSION_STORAGE_KEY);
}

export function createLocalAuthAdapter(options = {}) {
  const storage = options.storage;
  let currentSession = options.initialSession
    ? normalizeSession(options.initialSession)
    : readStoredSession(storage) || buildAnonymousSession({ reason: "local_adapter_default" });

  const commit = (session) => {
    currentSession = session;
    persistSession(currentSession, storage);
    return currentSession;
  };

  return {
    async signUpWithEmail(payload = {}) {
      return commit(
        buildLocalSession(
          buildLocalUser(payload, {
            id: "local-user-signup",
            email: payload?.email || "local.user@example.com",
            name: payload?.name || "Local User",
            provider: "password",
            authMode: "signup",
          })
        )
      );
    },
    async signInWithEmail(payload = {}) {
      return commit(
        buildLocalSession(
          buildLocalUser(payload, {
            id: "local-user-password",
            email: payload?.email || "local.user@example.com",
            name: payload?.name || "Local User",
            provider: "password",
            authMode: "signin",
          })
        )
      );
    },
    async signInWithGoogle(payload = {}) {
      return commit(
        buildLocalSession(
          buildLocalUser(payload?.profile ?? payload, {
            id: "local-user-google",
            email: "local.google@example.com",
            name: "Local Google User",
            provider: "google",
          })
        )
      );
    },
    async signOut() {
      clearStoredSession(storage);
      currentSession = buildAnonymousSession({ reason: "local_sign_out" });
      return currentSession;
    },
    async getSession() {
      if (currentSession?.status === "expired" || !isSessionAuthenticated(currentSession)) {
        const hydrated = readStoredSession(storage);
        if (hydrated) {
          currentSession = hydrated;
          return currentSession;
        }
      }
      return currentSession;
    },
    async refreshSession() {
      if (!currentSession?.canRefresh || !currentSession?.user) return currentSession;
      return commit(
        normalizeSession({
          ...currentSession,
          issuedAt: new Date().toISOString(),
          expiresAt: futureIsoDate(60),
        })
      );
    },
  };
}
