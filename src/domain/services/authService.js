const DEFAULT_REFRESH_WINDOW_MS = 60 * 1000;

function toIsoDate(value) {
  if (!value) return null;
  if (typeof value === "string") {
    const parsed = Date.parse(value);
    return Number.isNaN(parsed) ? null : new Date(parsed).toISOString();
  }
  if (typeof value === "number") {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
  }
  return null;
}

function resolveExpiryDate(rawDate, fallbackSeconds, now) {
  const normalizedDate = toIsoDate(rawDate);
  if (normalizedDate) return normalizedDate;
  if (typeof fallbackSeconds !== "number" || Number.isNaN(fallbackSeconds)) return null;
  return new Date(now + fallbackSeconds * 1000).toISOString();
}

function normalizeUser(rawUser) {
  if (!rawUser) return null;
  const roles = Array.isArray(rawUser.roles)
    ? rawUser.roles.filter(Boolean)
    : Array.isArray(rawUser.authorities)
      ? rawUser.authorities.filter(Boolean)
      : [];

  return {
    id: rawUser.id ?? rawUser.userId ?? rawUser.sub ?? null,
    email: rawUser.email ?? null,
    name: rawUser.name ?? rawUser.fullName ?? rawUser.displayName ?? null,
    avatarUrl: rawUser.avatarUrl ?? rawUser.picture ?? null,
    provider: rawUser.provider ?? null,
    roles,
  };
}

export function buildAnonymousSession(overrides = {}) {
  return {
    status: "anonymous",
    authenticated: false,
    user: null,
    accessToken: null,
    refreshToken: null,
    issuedAt: null,
    expiresAt: null,
    refreshExpiresAt: null,
    canRefresh: false,
    refreshPending: false,
    ...overrides,
  };
}

export function normalizeSession(rawSession, options = {}) {
  const now = options.now ?? Date.now();
  if (!rawSession) return buildAnonymousSession();

  const accessToken = rawSession.accessToken ?? rawSession.token ?? null;
  const refreshToken = rawSession.refreshToken ?? null;
  const issuedAt = toIsoDate(rawSession.issuedAt ?? rawSession.createdAt) ?? new Date(now).toISOString();
  const expiresAt = resolveExpiryDate(
    rawSession.expiresAt ?? rawSession.accessTokenExpiresAt,
    rawSession.expiresInSeconds,
    now
  );
  const refreshExpiresAt = resolveExpiryDate(
    rawSession.refreshExpiresAt ?? rawSession.refreshTokenExpiresAt,
    rawSession.refreshExpiresInSeconds,
    now
  );
  const user = normalizeUser(rawSession.user ?? rawSession.principal ?? rawSession.account);
  const hasIdentity = Boolean(
    rawSession.authenticated ??
      rawSession.isAuthenticated ??
      user ??
      accessToken ??
      rawSession.sessionId
  );
  const isExpired = expiresAt ? Date.parse(expiresAt) <= now : false;
  const refreshExpired = refreshExpiresAt ? Date.parse(refreshExpiresAt) <= now : false;

  if (!hasIdentity) {
    return buildAnonymousSession({
      issuedAt,
      expiresAt,
      refreshExpiresAt,
    });
  }

  return {
    status: isExpired ? "expired" : "authenticated",
    authenticated: !isExpired,
    user,
    accessToken,
    refreshToken,
    issuedAt,
    expiresAt,
    refreshExpiresAt,
    canRefresh: Boolean(rawSession.canRefresh ?? refreshToken ?? refreshExpiresAt) && !refreshExpired,
    refreshPending: Boolean(rawSession.refreshPending),
  };
}

export function isSessionAuthenticated(session) {
  return Boolean(session?.authenticated && session?.status === "authenticated");
}

export function isSessionExpired(session, options = {}) {
  if (!session?.expiresAt) return false;
  const now = options.now ?? Date.now();
  return Date.parse(session.expiresAt) <= now;
}

export function shouldRefreshSession(session, options = {}) {
  if (!session?.canRefresh || !session?.expiresAt) return false;
  const now = options.now ?? Date.now();
  const refreshWindowMs = options.refreshWindowMs ?? DEFAULT_REFRESH_WINDOW_MS;
  return Date.parse(session.expiresAt) - now <= refreshWindowMs;
}

export function assertAuthServiceContract(adapter) {
  const requiredMethods = [
    "signUpWithEmail",
    "signInWithEmail",
    "signInWithGoogle",
    "signOut",
    "getSession",
  ];

  requiredMethods.forEach((methodName) => {
    if (typeof adapter?.[methodName] !== "function") {
      throw new Error(`Auth adapter is missing required method "${methodName}"`);
    }
  });

  return adapter;
}

export function createAuthService(adapter, options = {}) {
  const authAdapter = assertAuthServiceContract(adapter);
  const refreshWindowMs = options.refreshWindowMs ?? DEFAULT_REFRESH_WINDOW_MS;

  async function refreshSession(refreshOptions = {}) {
    if (typeof authAdapter.refreshSession !== "function") {
      return normalizeSession(await authAdapter.getSession(refreshOptions), refreshOptions);
    }

    try {
      return normalizeSession(await authAdapter.refreshSession(refreshOptions), refreshOptions);
    } catch (error) {
      if (refreshOptions.throwOnError) throw error;
      return buildAnonymousSession({ reason: "refresh_failed" });
    }
  }

  async function getSession(getOptions = {}) {
    const session = normalizeSession(await authAdapter.getSession(getOptions), getOptions);

    if (session.status === "expired" && session.canRefresh) {
      return refreshSession({ ...getOptions, reason: "expired" });
    }

    if (shouldRefreshSession(session, { ...getOptions, refreshWindowMs })) {
      return refreshSession({ ...getOptions, reason: "expiring_soon" });
    }

    return session;
  }

  return {
    async signUpWithEmail(payload, requestOptions) {
      return normalizeSession(await authAdapter.signUpWithEmail(payload, requestOptions), requestOptions);
    },
    async signInWithEmail(payload, requestOptions) {
      return normalizeSession(await authAdapter.signInWithEmail(payload, requestOptions), requestOptions);
    },
    async signInWithGoogle(payload, requestOptions) {
      return normalizeSession(await authAdapter.signInWithGoogle(payload, requestOptions), requestOptions);
    },
    async signOut(requestOptions) {
      await authAdapter.signOut(requestOptions);
      return buildAnonymousSession({ reason: "signed_out" });
    },
    getSession,
    refreshSession,
  };
}

export { DEFAULT_REFRESH_WINDOW_MS };
