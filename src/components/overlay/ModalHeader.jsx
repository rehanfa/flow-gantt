import React from "react";

export default function ModalHeader({ th, title, onClose }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
      <h2 style={{ color: th.textPrimary, fontSize: 18, fontWeight: 700, margin: 0 }}>{title}</h2>
      <button
        onClick={onClose}
        style={{
          background: "none",
          border: "none",
          color: th.textMuted,
          fontSize: 20,
          cursor: "pointer",
          width: 32,
          height: 32,
          borderRadius: 8,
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
  );
}
