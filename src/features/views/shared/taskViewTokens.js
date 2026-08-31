/**
 * Shared layout tokens for task trees: Tasks tab, Gantt label column, Split task panel.
 * Theme-agnostic px; pair with `useTheme()` for colors.
 */
export const TV = {
  /** Tasks list (comfortable): root padding + per-depth step */
  listIndentBase: 20,
  listIndentStep: 22,
  /** Gantt frozen label column */
  ganttLabelIndentBase: 10,
  /** Split left panel (narrow rail) */
  splitIndentBase: 8,
  /** Shared step for dense rows (gantt label + split) */
  denseIndentStep: 14,

  dragHandleWidth: 18,
  /** Minimum hit target for expand/collapse control */
  chevronMinWidth: 26,
  /** Type color bar + icon cluster (approx.) */
  typeBarIconCluster: 19,

  /** Vertical padding for group section headers (Tasks + split) */
  groupHeaderPaddingY: 9,
  groupHeaderPaddingX: 16,

  /** Gap from row left padding to tree thread line (after chevron column) */
  treeLineGapAfterChevron: 6,

  /** From list row `paddingLeft` origin to vertical connector (matches legacy pl+28) */
  listConnectorOffsetFromPl: 28,
  /** Extra indent for “+ Add child” row from connector line */
  listAddChildExtraFromConnector: 8,

  /** Slightly larger chevron glyph in list view for readability */
  listChevronFontSize: 10,
  denseChevronFontSize: 9,

  /** Shared toolbar control height (Tasks / Gantt / Split) */
  toolbarControlH: 30,
  toolbarSearchMax: 220,
  /** Hide Progress + Assignee columns below this toolbar width (keep Name / Due / Status) */
  listHideSecondaryColsAt: 1060,
  /** Collapse Tasks toolbar into a single Filters control */
  listToolbarCompactAt: 900,
  /** Split divider visual vs pointer hit target */
  splitDividerVisual: 5,
  splitDividerHit: 12,
};

export function listRowPaddingLeft(depth) {
  return TV.listIndentBase + depth * TV.listIndentStep;
}

export function ganttLabelPaddingLeft(depth) {
  return TV.ganttLabelIndentBase + depth * TV.denseIndentStep;
}

export function splitRowPaddingLeft(depth) {
  return TV.splitIndentBase + depth * TV.denseIndentStep;
}

/** Vertical thread line `left` (absolute) under expanded children */
export function listConnectorLineLeft(depth) {
  return listRowPaddingLeft(depth) + TV.listConnectorOffsetFromPl;
}

export function listAddChildRowPaddingLeft(depth) {
  return listConnectorLineLeft(depth) + TV.listAddChildExtraFromConnector;
}

/** Shorter in-row status label (full string in `title`) */
export function statusShortLabel(status) {
  const m = {
    "To Do": "Todo",
    "In Progress": "Prog",
    "In Review": "Rev",
    Done: "Done",
    Blocked: "Block",
  };
  return m[status] ?? status;
}

/** Single-letter priority (full in `title`) */
export function priorityShortLabel(priority) {
  const m = { Urgent: "U", High: "H", Normal: "N", Low: "L" };
  return m[priority] ?? (priority ? String(priority)[0] : "");
}

/** Hex alpha suffix for `th.border` row dividers — lighter for nested rows */
export function listRowBorderAlpha(depth) {
  return depth > 0 ? "10" : "16";
}

/**
 * Neutral “count” pill (group task totals, subtask tallies) — avoids using `th.border`
 * as a fill (reads heavy / can pick up wrong hue next to tinted rows).
 * @param {object} th
 * @param {{dense?:boolean,mini?:boolean,subtle?:boolean}} [opts]
 *   `mini` — smallest chip for inline “3/5” style fractions next to task names (not group totals).
 *   `subtle` — group header totals (e.g. PLANNING · 1): low contrast, small radius so it does not read like a notification dot.
 */
export function taskCountPillStyle(th, opts = {}) {
  const dense = Boolean(opts.dense);
  const mini = Boolean(opts.mini);
  const subtle = Boolean(opts.subtle);
  if (mini) {
    return {
      fontSize: 8,
      fontWeight: 600,
      letterSpacing: 0,
      color: th.textFaint,
      background: th.night ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.035)",
      border: `1px solid ${th.night ? "rgba(255,255,255,0.07)" : `${th.border}99`}`,
      padding: "0 4px",
      borderRadius: 6,
      lineHeight: "13px",
      whiteSpace: "nowrap",
      flexShrink: 0,
    };
  }
  if (subtle) {
    return {
      fontSize: 9,
      fontWeight: 600,
      letterSpacing: 0.02,
      color: th.textFaint,
      background: th.night ? "rgba(255,255,255,0.035)" : "rgba(0,0,0,0.02)",
      border: `1px solid ${th.night ? "rgba(255,255,255,0.06)" : `${th.border}55`}`,
      padding: "0 5px",
      borderRadius: 6,
      lineHeight: "15px",
      whiteSpace: "nowrap",
      flexShrink: 0,
    };
  }
  return {
    fontSize: dense ? 9 : 10,
    fontWeight: dense ? 700 : 600,
    letterSpacing: dense ? 0.02 : 0,
    color: th.textMuted,
    background: th.night ? "rgba(255,255,255,0.06)" : th.panelBg || "#f4f5f8",
    border: `1px solid ${th.night ? "rgba(255,255,255,0.1)" : th.borderSub}`,
    padding: dense ? "1px 6px" : "1px 8px",
    borderRadius: 10,
    lineHeight: dense ? "16px" : "17px",
    whiteSpace: "nowrap",
    flexShrink: 0,
  };
}

/**
 * Vertical thread under expanded children (Tasks list).
 * Low-contrast line with soft fade at top/bottom so it reads as guide, not grid noise.
 * @param {object} th - theme from useTheme()
 */
export function listTreeThreadStyle(th) {
  const night = Boolean(th.night);
  return {
    width: 1,
    borderRadius: 1,
    pointerEvents: "none",
    background: night
      ? "linear-gradient(180deg, transparent 0%, rgba(255,255,255,0.055) 10%, rgba(255,255,255,0.038) 50%, rgba(255,255,255,0.055) 90%, transparent 100%)"
      : "linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.07) 10%, rgba(0,0,0,0.045) 50%, rgba(0,0,0,0.07) 90%, transparent 100%)",
  };
}
