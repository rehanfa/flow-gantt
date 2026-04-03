import React from "react";

export default function Modal({ th, isMobile, onClose, children, footer, width = 540 }) {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,.45)",
        display: "flex",
        alignItems: isMobile ? "flex-end" : "center",
        justifyContent: "center",
        zIndex: 9000,
        padding: isMobile ? 0 : "16px",
      }}
      onClick={onClose}
    >
      <div
        className="fade-in"
        style={{
          background: th.modalBg,
          borderRadius: isMobile ? "20px 20px 0 0" : 16,
          width: isMobile ? "100%" : Math.min(width, window.innerWidth - 32),
          maxHeight: isMobile ? "92dvh" : "88vh",
          display: "flex",
          flexDirection: "column",
          boxShadow: "0 20px 60px rgba(0,0,0,.2)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {isMobile && <div style={{ width: 40, height: 4, borderRadius: 2, background: "#e0e0e0", margin: "12px auto 0", flexShrink: 0 }} />}
        <div style={{ overflowY: "auto", flex: 1, padding: isMobile ? "16px 16px 8px" : "20px 24px 8px", WebkitOverflowScrolling: "touch" }}>
          {children}
        </div>
        {footer}
      </div>
    </div>
  );
}
