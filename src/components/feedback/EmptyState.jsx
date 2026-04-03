import React from "react";

const EMPTY_ILLUSTRATIONS = {
  tasks: (color) => (
    <svg width="52" height="52" viewBox="0 0 52 52" fill="none">
      <rect x="8" y="6" width="36" height="40" rx="5" fill={color + "15"} stroke={color + "40"} strokeWidth="1.5" />
      <rect x="15" y="16" width="22" height="3" rx="1.5" fill={color + "60"} />
      <rect x="15" y="23" width="16" height="3" rx="1.5" fill={color + "40"} />
      <rect x="15" y="30" width="19" height="3" rx="1.5" fill={color + "40"} />
      <circle cx="38" cy="38" r="9" fill={color} opacity="0.9" />
      <line x1="38" y1="33.5" x2="38" y2="42.5" stroke="white" strokeWidth="2" strokeLinecap="round" />
      <line x1="33.5" y1="38" x2="42.5" y2="38" stroke="white" strokeWidth="2" strokeLinecap="round" />
    </svg>
  ),
  members: (color) => (
    <svg width="52" height="52" viewBox="0 0 52 52" fill="none">
      <circle cx="20" cy="18" r="8" fill={color + "20"} stroke={color + "50"} strokeWidth="1.5" />
      <path d="M6 42c0-7.732 6.268-14 14-14s14 6.268 14 14" stroke={color + "50"} strokeWidth="1.5" strokeLinecap="round" fill="none" />
      <circle cx="36" cy="18" r="6" fill={color + "15"} stroke={color + "40"} strokeWidth="1.5" />
      <path d="M28 42c0-5.523 3.582-10 8-10" stroke={color + "40"} strokeWidth="1.5" strokeLinecap="round" fill="none" />
      <circle cx="38" cy="38" r="9" fill={color} opacity="0.9" />
      <line x1="38" y1="33.5" x2="38" y2="42.5" stroke="white" strokeWidth="2" strokeLinecap="round" />
      <line x1="33.5" y1="38" x2="42.5" y2="38" stroke="white" strokeWidth="2" strokeLinecap="round" />
    </svg>
  ),
  gantt: (color) => (
    <svg width="52" height="52" viewBox="0 0 52 52" fill="none">
      <rect x="6" y="8" width="40" height="36" rx="5" fill={color + "10"} stroke={color + "30"} strokeWidth="1.5" />
      <rect x="12" y="17" width="14" height="4" rx="2" fill={color + "60"} />
      <rect x="18" y="25" width="18" height="4" rx="2" fill={color + "45"} />
      <rect x="14" y="33" width="20" height="4" rx="2" fill={color + "30"} />
      <line x1="12" y1="13" x2="12" y2="42" stroke={color + "30"} strokeWidth="1" strokeDasharray="2 2" />
    </svg>
  ),
  projects: (color) => (
    <svg width="52" height="52" viewBox="0 0 52 52" fill="none">
      <path d="M8 16a4 4 0 0 1 4-4h8l4 5h16a4 4 0 0 1 4 4v16a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4V16z" fill={color + "15"} stroke={color + "40"} strokeWidth="1.5" />
      <circle cx="38" cy="38" r="9" fill={color} opacity="0.9" />
      <line x1="38" y1="33.5" x2="38" y2="42.5" stroke="white" strokeWidth="2" strokeLinecap="round" />
      <line x1="33.5" y1="38" x2="42.5" y2="38" stroke="white" strokeWidth="2" strokeLinecap="round" />
    </svg>
  ),
  search: (color) => (
    <svg width="52" height="52" viewBox="0 0 52 52" fill="none">
      <circle cx="22" cy="22" r="13" fill={color + "15"} stroke={color + "40"} strokeWidth="1.5" />
      <line x1="31" y1="31" x2="44" y2="44" stroke={color + "50"} strokeWidth="2.5" strokeLinecap="round" />
      <line x1="17" y1="22" x2="27" y2="22" stroke={color + "60"} strokeWidth="2" strokeLinecap="round" />
    </svg>
  ),
  assigned: (color) => (
    <svg width="52" height="52" viewBox="0 0 52 52" fill="none">
      <rect x="10" y="8" width="32" height="36" rx="4" fill={color + "10"} stroke={color + "30"} strokeWidth="1.5" />
      <path d="M20 26l4 4 8-8" stroke={color + "70"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <rect x="16" y="16" width="20" height="2.5" rx="1.25" fill={color + "30"} />
      <rect x="16" y="36" width="12" height="2.5" rx="1.25" fill={color + "20"} />
    </svg>
  ),
};

export default function EmptyState({ th, type = "tasks", title, subtitle, action, actionLabel, compact = false }) {
  const color = th.accent;
  const illus = EMPTY_ILLUSTRATIONS[type] || EMPTY_ILLUSTRATIONS.tasks;
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: compact ? "24px 16px" : "44px 24px",
        gap: compact ? 8 : 12,
        flex: 1,
        textAlign: "center",
      }}
    >
      <div
        style={{
          width: compact ? 56 : 72,
          height: compact ? 56 : 72,
          borderRadius: compact ? 16 : 20,
          background: color + "0d",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          marginBottom: compact ? 2 : 4,
        }}
      >
        {illus(color)}
      </div>
      <div style={{ fontSize: compact ? 13 : 15, fontWeight: 700, color: th.textPrimary, lineHeight: 1.3 }}>{title}</div>
      {subtitle && <div style={{ fontSize: compact ? 11 : 12, color: th.textMuted, maxWidth: 220, lineHeight: 1.5 }}>{subtitle}</div>}
      {action && actionLabel && (
        <button
          onClick={action}
          style={{
            marginTop: 4,
            padding: compact ? "5px 14px" : "7px 18px",
            borderRadius: 8,
            border: "none",
            background: color,
            color: "#fff",
            cursor: "pointer",
            fontSize: compact ? 11 : 12,
            fontWeight: 600,
            boxShadow: `0 2px 8px ${color}44`,
            transition: "opacity .15s",
          }}
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
