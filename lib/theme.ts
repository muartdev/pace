import { TaskPriority, TaskStatus, TonePreference } from "@/types/domain";

export const theme = {
  colors: {
    bg: "#0B0D11",
    bgElevated: "#10151B",
    card: "#141920",
    cardAlt: "#181E26",
    border: "rgba(255, 255, 255, 0.07)",
    borderStrong: "rgba(166, 181, 201, 0.22)",
    text: "#F3F5F7",
    textMuted: "#A7B0BC",
    textSubtle: "#727B89",
    accent: "#A6B5C9",
    accentSoft: "rgba(166, 181, 201, 0.12)",
    success: "#7FB392",
    warning: "#C89A66",
    danger: "#D27D77",
    info: "#88A5C8",
    overlay: "rgba(11, 13, 17, 0.82)",
  },
  spacing: {
    xs: 6,
    sm: 10,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 40,
  },
  radius: {
    sm: 12,
    md: 18,
    lg: 26,
    pill: 999,
  },
};

export const typography = {
  h1: {
    fontSize: 31,
    fontWeight: "700" as const,
    letterSpacing: -0.8,
  },
  h2: {
    fontSize: 23,
    fontWeight: "700" as const,
    letterSpacing: -0.4,
  },
  h3: {
    fontSize: 17,
    fontWeight: "600" as const,
    letterSpacing: -0.2,
  },
  body: {
    fontSize: 15,
    fontWeight: "500" as const,
    lineHeight: 22,
  },
  caption: {
    fontSize: 13,
    fontWeight: "500" as const,
    lineHeight: 18,
  },
};

export function getPriorityColor(priority: TaskPriority) {
  switch (priority) {
    case "critical":
      return theme.colors.danger;
    case "high":
      return theme.colors.warning;
    case "medium":
      return theme.colors.info;
    default:
      return theme.colors.textMuted;
  }
}

export function getStatusColor(status: TaskStatus) {
  switch (status) {
    case "completed":
      return theme.colors.success;
    case "in_progress":
      return theme.colors.info;
    case "skipped":
      return theme.colors.warning;
    case "postponed":
      return theme.colors.textMuted;
    default:
      return theme.colors.borderStrong;
  }
}

export function getToneAccent(tone: TonePreference) {
  switch (tone) {
    case "soft":
      return theme.colors.info;
    case "strict":
      return theme.colors.accent;
    default:
      return theme.colors.success;
  }
}
