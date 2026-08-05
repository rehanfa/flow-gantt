import { useState } from "react";
import { useAuth, useTheme, useToast } from "../../hooks/contexts.js";
import Field from "../../components/form/Field.jsx";
import { mkIS } from "../views/viewStyles.js";
import { mapAuthError } from "./mapAuthError.js";
import { LOCAL_DEMO_ROLE_HINTS } from "../../domain/seeds/localDemoUsers.js";
import { resolveAuthMode } from "../../services/auth/createConfiguredAuthService.js";

export default function AuthForm({
  initialMode = "signin",
  showCancel = false,
  onCancel,
  onSuccess,
  testId = "auth-form",
}) {
  const th = useTheme();
  const toast = useToast();
  const { authService, setSession } = useAuth();
  const tIS = mkIS(th);
  const isLocalAuth = resolveAuthMode(import.meta.env?.VITE_AUTH_MODE) === "local";

  const [mode, setMode] = useState(initialMode === "signup" ? "signup" : "signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const isSignup = mode === "signup";
  const title = isSignup ? "Create account" : "Sign in";

  const finishSuccess = (session, successMessage) => {
    setSession(session);
    toast(successMessage, "success");
    onSuccess?.(session);
  };

  const runAuth = async (action, successMessage) => {
    setSubmitting(true);
    setError(null);
    try {
      const session = await action();
      finishSuccess(session, successMessage);
    } catch (err) {
      setError(mapAuthError(err).message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEmailSubmit = async () => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError("Email and password are required.");
      return;
    }
    if (isSignup) {
      await runAuth(
        () =>
          authService.signUpWithEmail({
            email: trimmedEmail,
            password,
            name: name.trim() || undefined,
          }),
        "Account created"
      );
      return;
    }
    await runAuth(
      () => authService.signInWithEmail({ email: trimmedEmail, password }),
      "Signed in"
    );
  };

  const handleGoogle = async () => {
    await runAuth(() => authService.signInWithGoogle({}), "Signed in with Google");
  };

  const switchMode = (next) => {
    setMode(next);
    setError(null);
  };

  return (
    <div data-testid={testId}>
      <h2 style={{ color: th.textPrimary, fontSize: 18, fontWeight: 700, margin: "0 0 14px" }}>{title}</h2>

      <div style={{ display: "flex", gap: 6, marginBottom: 16 }} role="tablist" aria-label="Auth mode">
        {[
          { id: "signin", label: "Sign in" },
          { id: "signup", label: "Sign up" },
        ].map((tab) => {
          const active = mode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              data-testid={`auth-tab-${tab.id}`}
              onClick={() => switchMode(tab.id)}
              disabled={submitting}
              style={{
                flex: 1,
                padding: "8px 10px",
                borderRadius: 8,
                border: `1px solid ${active ? th.accent : th.border}`,
                background: active ? th.accentSoftBg : "none",
                color: active ? th.accent : th.textMuted,
                cursor: submitting ? "not-allowed" : "pointer",
                fontSize: 12,
                fontWeight: active ? 700 : 500,
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 14, paddingBottom: 8 }}>
        {isSignup && (
          <Field th={th} label="Name">
            <input
              style={tIS}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              autoComplete="name"
              data-testid="auth-name"
              disabled={submitting}
            />
          </Field>
        )}
        <Field th={th} label="Email" required>
          <input
            style={tIS}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            autoFocus
            data-testid="auth-email"
            disabled={submitting}
          />
        </Field>
        <Field th={th} label="Password" required>
          <input
            style={tIS}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            autoComplete={isSignup ? "new-password" : "current-password"}
            data-testid="auth-password"
            disabled={submitting}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleEmailSubmit();
              }
            }}
          />
        </Field>

        {isLocalAuth && !isSignup && (
          <div
            data-testid="auth-local-role-hints"
            style={{
              padding: "10px 12px",
              borderRadius: 8,
              background: th.night ? "rgba(79,110,232,0.12)" : th.accentSoftBg || "#eef2ff",
              border: `1px solid ${th.night ? "rgba(79,110,232,0.35)" : th.border}`,
              color: th.textSub,
              fontSize: 11,
              lineHeight: 1.45,
            }}
          >
            <div style={{ fontWeight: 700, color: th.textPrimary, marginBottom: 4 }}>Local demo roles</div>
            {LOCAL_DEMO_ROLE_HINTS.map((hint) => (
              <div key={hint.email}>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => {
                    setEmail(hint.email);
                    if (!password) setPassword("demo");
                  }}
                  style={{
                    background: "none",
                    border: "none",
                    padding: 0,
                    color: th.accent,
                    cursor: submitting ? "not-allowed" : "pointer",
                    fontSize: 11,
                    fontWeight: 600,
                    textDecoration: "underline",
                  }}
                >
                  {hint.email}
                </button>
                <span> → {hint.role}</span>
                <span style={{ color: th.textFaint }}> (any password)</span>
              </div>
            ))}
          </div>
        )}

        {error && (
          <div
            role="alert"
            data-testid="auth-error"
            style={{
              padding: "10px 12px",
              borderRadius: 8,
              background: th.night ? "rgba(239,68,68,0.12)" : "#fef2f2",
              border: `1px solid ${th.night ? "rgba(239,68,68,0.35)" : "#fecaca"}`,
              color: "#ef4444",
              fontSize: 12,
              fontWeight: 500,
              lineHeight: 1.4,
            }}
          >
            {error}
          </div>
        )}

        <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 4 }}>
          <div style={{ flex: 1, height: 1, background: th.border }} />
          <span style={{ fontSize: 11, color: th.textMuted, fontWeight: 500 }}>or</span>
          <div style={{ flex: 1, height: 1, background: th.border }} />
        </div>

        <button
          type="button"
          onClick={handleGoogle}
          disabled={submitting}
          data-testid="auth-google"
          style={{
            width: "100%",
            padding: "10px 14px",
            borderRadius: 8,
            border: `1px solid ${th.border}`,
            background: th.inputBg,
            color: th.textPrimary,
            cursor: submitting ? "not-allowed" : "pointer",
            fontSize: 13,
            fontWeight: 600,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#EA4335"
              d="M12 10.2v3.6h5.1c-.2 1.2-1.5 3.6-5.1 3.6-3.1 0-5.6-2.5-5.6-5.6S8.9 6.2 12 6.2c1.8 0 3 .7 3.7 1.4l2.5-2.4C16.7 3.7 14.6 2.8 12 2.8 6.9 2.8 2.8 6.9 2.8 12S6.9 21.2 12 21.2c5.5 0 9.1-3.9 9.1-9.3 0-.6-.1-1.1-.2-1.6H12z"
            />
          </svg>
          Continue with Google
        </button>

        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 4 }}>
          {showCancel && (
            <button
              type="button"
              onClick={onCancel}
              disabled={submitting}
              data-testid="auth-cancel"
              style={{
                padding: "10px 20px",
                borderRadius: 8,
                border: `1px solid ${th.border}`,
                background: "none",
                color: th.textSub,
                cursor: submitting ? "not-allowed" : "pointer",
                fontSize: 13,
                fontWeight: 500,
              }}
            >
              Cancel
            </button>
          )}
          <button
            type="button"
            onClick={handleEmailSubmit}
            disabled={submitting}
            data-testid="auth-submit"
            style={{
              padding: "10px 24px",
              borderRadius: 8,
              border: "none",
              background: submitting ? th.borderSub : th.accent,
              color: "#fff",
              cursor: submitting ? "not-allowed" : "pointer",
              fontSize: 13,
              fontWeight: 600,
              flex: showCancel ? undefined : 1,
            }}
          >
            {submitting ? "Please wait…" : isSignup ? "Sign up" : "Sign in"}
          </button>
        </div>
      </div>
    </div>
  );
}
