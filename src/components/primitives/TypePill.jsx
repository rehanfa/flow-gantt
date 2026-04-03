import React from "react";
import { TYPE_META } from "../../domain/constants/taskConstants.js";

export default function TypePill({ type, typeMeta }) {
  const meta = typeMeta || TYPE_META;
  const m = meta[type] || meta.Task || TYPE_META.Task;
  return (
    <span className="type-pill" style={{ color: m.color, borderColor: m.color + "44", background: m.color + "11" }}>
      {m.icon} {type}
    </span>
  );
}
