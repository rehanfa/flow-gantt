export const TASK_TYPES = ["Epic", "Story", "Task", "Subtask", "Bug", "Spike", "Milestone"];
export const PRIORITIES = ["Urgent", "High", "Normal", "Low"];
export const STATUSES = ["To Do", "In Progress", "In Review", "Done", "Blocked"];

export const COLORS_P = { Urgent: "#ef4444", High: "#f97316", Normal: "#3b82f6", Low: "#9ca3af" };
export const COLORS_S = {
  "To Do": "#6b7280",
  "In Progress": "#1d4ed8",
  "In Review": "#b45309",
  Done: "#15803d",
  Blocked: "#dc2626",
};
export const STATUS_BG = {
  "To Do": "#f3f4f6",
  "In Progress": "#dbeafe",
  "In Review": "#fef9c3",
  Done: "#dcfce7",
  Blocked: "#fee2e2",
};

export const TYPE_META = {
  Epic: { icon: "⚡", color: "#3b82f6" },
  Story: { icon: "📖", color: "#8b5cf6" },
  Task: { icon: "✅", color: "#10b981" },
  Subtask: { icon: "◎", color: "#64748b" },
  Bug: { icon: "🐛", color: "#ef4444" },
  Spike: { icon: "⚑", color: "#f59e0b" },
  Milestone: { icon: "◆", color: "#ec4899" },
};

export const PROJECT_COLORS = ["#4f6ee8", "#2196F3", "#4CAF50", "#FF9800", "#F44336", "#ec4899", "#14b8a6", "#FFC107"];
export const PROJECT_ICONS = ["🚀", "📦", "🎯", "💡", "🛠️", "🌐", "📊", "🔥"];

export const DAY_W = 26;
export const ROW_H = 38;
export const SIDEBAR_W = 240;
export const HEADER_H = 52;
export const TOTAL_DAYS = 52;
