import React from "react";

export default function TaskPanel({ th, isMobile, isTablet, onClose, children, footer, title }) {
  const isSmall = isMobile || isTablet;

  if (isSmall) {
    return (
      <div
        style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.45)", display: "flex", alignItems: "flex-end", justifyContent: "center", zIndex: 9000 }}
        onClick={onClose}
      >
        <div
          style={{ background: th.modalBg, borderRadius: "20px 20px 0 0", width: "100%", maxHeight: "92dvh", display: "flex", flexDirection: "column", boxShadow: "0 20px 60px rgba(0,0,0,.2)" }}
          onClick={(e) => e.stopPropagation()}
        >
          <div style={{ width: 40, height: 4, borderRadius: 2, background: "#e0e0e0", margin: "12px auto 0", flexShrink: 0 }} />
          <div style={{ overflowY: "auto", flex: 1, padding: "16px 16px 8px", WebkitOverflowScrolling: "touch" }}>{children}</div>
          {footer}
        </div>
      </div>
    );
  }

  return (
    <>
      <div style={{ position: "fixed", inset: 0, zIndex: 8999, pointerEvents: "none", background: "rgba(0,0,0,0)" }} />
      <div
        style={{
          position: "fixed",
          top: 0,
          right: 0,
          bottom: 0,
          width: Math.min(480, window.innerWidth - 60),
          zIndex: 9000,
          background: th.modalBg,
          borderLeft: `1px solid ${th.borderSub}`,
          display: "flex",
          flexDirection: "column",
          boxShadow: "-8px 0 40px rgba(0,0,0,.15)",
          animation: "slideInRight .2s cubic-bezier(.4,0,.2,1)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 20px", borderBottom: `1px solid ${th.border}`, flexShrink: 0, background: th.modalBg }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 4, height: 20, borderRadius: 2, background: th.accent, flexShrink: 0 }} />
            <h2 style={{ color: th.textPrimary, fontSize: 15, fontWeight: 700, margin: 0 }}>{title}</h2>
          </div>
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: `1px solid ${th.border}`,
              color: th.textMuted,
              fontSize: 14,
              cursor: "pointer",
              width: 28,
              height: 28,
              borderRadius: 7,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              lineHeight: 1,
            }}
            className="btn-ghost"
          >
            ✕
          </button>
        </div>
        <div style={{ overflowY: "auto", flex: 1, padding: "16px 20px 0", WebkitOverflowScrolling: "touch" }}>{children}</div>
        {footer}
      </div>
    </>
  );
}
