import {
  MainGoal,
  MissReason,
  TaskCategory,
  TaskPriority,
  TaskRepeatType,
  TaskStatus,
  TonePreference,
} from "@/types/domain";

export const MAIN_GOAL_OPTIONS: { label: string; value: MainGoal }[] = [
  { label: "Study", value: "study" },
  { label: "Work", value: "work" },
  { label: "Fitness", value: "fitness" },
  { label: "Routine", value: "routine" },
  { label: "Personal", value: "personal" },
];

export const TONE_OPTIONS: { label: string; value: TonePreference }[] = [
  { label: "Soft", value: "soft" },
  { label: "Balanced", value: "balanced" },
  { label: "Strict", value: "strict" },
];

export const PRIORITY_OPTIONS: { label: string; value: TaskPriority }[] = [
  { label: "Low", value: "low" },
  { label: "Medium", value: "medium" },
  { label: "High", value: "high" },
  { label: "Critical", value: "critical" },
];

export const CATEGORY_OPTIONS: { label: string; value: TaskCategory }[] = [
  { label: "Study", value: "study" },
  { label: "Work", value: "work" },
  { label: "Health", value: "health" },
  { label: "Life", value: "life" },
  { label: "Custom", value: "custom" },
];

export const REPEAT_OPTIONS: { label: string; value: TaskRepeatType }[] = [
  { label: "None", value: "none" },
  { label: "Daily", value: "daily" },
  { label: "Weekly", value: "weekly" },
];

export const MISS_REASON_OPTIONS: { label: string; value: MissReason }[] = [
  { label: "No time", value: "no_time" },
  { label: "Low energy", value: "low_energy" },
  { label: "Forgot", value: "forgot" },
  { label: "Task too big", value: "task_too_big" },
  { label: "Procrastinated", value: "procrastinated" },
  { label: "Wrong timing", value: "wrong_timing" },
  { label: "Other", value: "other" },
];

export const STATUS_LABELS: Record<TaskStatus, string> = {
  pending: "Pending",
  in_progress: "In progress",
  completed: "Completed",
  skipped: "Skipped",
  postponed: "Postponed",
};

export const PRIORITY_WEIGHT: Record<TaskPriority, number> = {
  critical: 100,
  high: 75,
  medium: 50,
  low: 25,
};

export const TIME_BLOCKS = [
  { key: "morning", label: "Morning", start: 5 * 60, end: 12 * 60 },
  { key: "afternoon", label: "Afternoon", start: 12 * 60, end: 18 * 60 },
  { key: "evening", label: "Evening", start: 18 * 60, end: 24 * 60 },
] as const;
