import { useTheme } from "../../hooks/contexts.js";
import AuthForm from "./AuthForm.jsx";

export default function AuthGate({ onSuccess }) {
  const th = useTheme();

  return (
    <div
      data-testid="auth-gate"
      style={{
        width: "100%",
        height: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: th.rootBg,
        padding: 16,
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 420,
          background: th.modalBg || th.cardBg,
          border: `1px solid ${th.border}`,
          borderRadius: 16,
          padding: "24px 24px 20px",
          boxShadow: th.night ? "0 12px 40px rgba(0,0,0,.35)" : "0 12px 40px rgba(0,0,0,.08)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18 }}>
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 9,
              background: "#4f6ee8",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              boxShadow: "0 2px 8px rgba(79,110,232,.35)",
            }}
          >
            <svg width="22" height="22" viewBox="0 0 32 32" fill="none" aria-hidden="true">
              <rect x="5" y="9" width="10" height="3" rx="1.5" fill="white" opacity="0.95" />
              <rect x="10" y="15" width="13" height="3" rx="1.5" fill="white" opacity="0.95" />
              <rect x="7" y="21" width="16" height="3" rx="1.5" fill="white" opacity="0.95" />
            </svg>
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15, color: th.textPrimary, letterSpacing: -0.3 }}>
              GanttFlow
            </div>
            <div style={{ fontSize: 12, color: th.textMuted }}>Sign in to continue</div>
          </div>
        </div>
        <AuthForm testId="auth-gate-form" onSuccess={onSuccess} />
      </div>
    </div>
  );
}
