import React from "react";

export default function Avatar({ name, color, size = 26 }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: color || "#4f6ee8",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: size * 0.38,
        fontWeight: 700,
        color: "#fff",
        flexShrink: 0,
        border: "2px solid rgba(255,255,255,.1)",
      }}
    >
      {name?.slice(0, 2)?.toUpperCase() || "?"}
    </div>
  );
}
