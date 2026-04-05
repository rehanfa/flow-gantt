import { createAuthService } from "../../domain/services/authService.js";
import { createAuthClient } from "./createAuthClient.js";
import { createLocalAuthAdapter } from "./createLocalAuthAdapter.js";
import { createRemoteAuthAdapter } from "./createRemoteAuthAdapter.js";

export function resolveAuthMode(mode) {
  return mode === "remote" ? "remote" : "local";
}

export function createConfiguredAuthService(options = {}) {
  const mode = resolveAuthMode(options.mode ?? import.meta.env?.VITE_AUTH_MODE);

  if (mode === "remote") {
    const client = createAuthClient({
      baseUrl: options.baseUrl ?? import.meta.env?.VITE_API_BASE_URL ?? "",
      fetchImpl: options.fetchImpl,
    });

    return createAuthService(
      createRemoteAuthAdapter({
        client,
        endpoints: options.endpoints,
      }),
      options
    );
  }

  return createAuthService(
    createLocalAuthAdapter({
      initialSession: options.initialSession,
    }),
    options
  );
}
