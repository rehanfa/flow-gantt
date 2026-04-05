import { AuthHttpError } from "./createAuthClient.js";
import { buildAnonymousSession } from "../../domain/services/authService.js";

export const DEFAULT_AUTH_ENDPOINTS = {
  signUpWithEmail: { method: "POST", path: "/v1/auth/signup" },
  signInWithEmail: { method: "POST", path: "/v1/auth/login" },
  signInWithGoogle: { method: "POST", path: "/v1/auth/google" },
  signOut: { method: "POST", path: "/v1/auth/logout" },
  getSession: { method: "GET", path: "/v1/auth/session" },
  refreshSession: { method: "POST", path: "/v1/auth/refresh" },
};

function unwrapSessionPayload(payload) {
  return payload?.session ?? payload?.data?.session ?? payload;
}

function isAnonymousResponse(error) {
  return error instanceof AuthHttpError && (error.status === 401 || error.status === 404);
}

export function createRemoteAuthAdapter(options = {}) {
  const client = options.client;
  const endpoints = {
    ...DEFAULT_AUTH_ENDPOINTS,
    ...(options.endpoints || {}),
  };

  if (!client?.request) {
    throw new Error("createRemoteAuthAdapter requires a client with a request method");
  }

  return {
    async signUpWithEmail(payload, requestOptions = {}) {
      const endpoint = endpoints.signUpWithEmail;
      return unwrapSessionPayload(
        await client.request(endpoint.path, {
          ...requestOptions,
          method: endpoint.method,
          body: payload,
        })
      );
    },
    async signInWithEmail(payload, requestOptions = {}) {
      const endpoint = endpoints.signInWithEmail;
      return unwrapSessionPayload(
        await client.request(endpoint.path, {
          ...requestOptions,
          method: endpoint.method,
          body: payload,
        })
      );
    },
    async signInWithGoogle(payload, requestOptions = {}) {
      const endpoint = endpoints.signInWithGoogle;
      return unwrapSessionPayload(
        await client.request(endpoint.path, {
          ...requestOptions,
          method: endpoint.method,
          body: payload,
        })
      );
    },
    async signOut(requestOptions = {}) {
      const endpoint = endpoints.signOut;
      await client.request(endpoint.path, {
        ...requestOptions,
        method: endpoint.method,
      });
      return buildAnonymousSession({ reason: "remote_sign_out" });
    },
    async getSession(requestOptions = {}) {
      const endpoint = endpoints.getSession;
      try {
        return unwrapSessionPayload(
          await client.request(endpoint.path, {
            ...requestOptions,
            method: endpoint.method,
          })
        );
      } catch (error) {
        if (isAnonymousResponse(error)) {
          return buildAnonymousSession({ reason: "remote_anonymous" });
        }
        throw error;
      }
    },
    async refreshSession(requestOptions = {}) {
      const endpoint = endpoints.refreshSession;
      try {
        return unwrapSessionPayload(
          await client.request(endpoint.path, {
            ...requestOptions,
            method: endpoint.method,
          })
        );
      } catch (error) {
        if (isAnonymousResponse(error)) {
          return buildAnonymousSession({ reason: "remote_refresh_missing" });
        }
        throw error;
      }
    },
  };
}
