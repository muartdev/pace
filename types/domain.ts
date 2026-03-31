export type MainGoal = "study" | "work" | "fitness" | "routine" | "personal";
export type TonePreference = "soft" | "balanced" | "strict";
export type TaskPriority = "low" | "medium" | "high" | "critical";
export type TaskCategory = "study" | "work" | "health" | "life" | "custom";
export type TaskRepeatType = "none" | "daily" | "weekly";
export type TaskStatus =
  | "pending"
  | "in_progress"
  | "completed"
  | "skipped"
  | "postponed";
export type MissReason =
  | "no_time"
  | "low_energy"
  | "forgot"
  | "task_too_big"
  | "procrastinated"
  | "wrong_timing"
  | "other";

export interface Profile {
  id: string;
  wakeTime: string;
  sleepTime: string;
  mainGoal: MainGoal;
  dailyAvailableHours: number;
  tonePreference: TonePreference;
  nightlyReviewTime: string;
  strictnessLevel: TonePreference;
  createdAt: string;
  updatedAt: string;
}

export interface ProfileDraft {
  wakeTime: string;
  sleepTime: string;
  mainGoal: MainGoal;
  dailyAvailableHours: number;
  tonePreference: TonePreference;
  nightlyReviewTime: string;
  strictnessLevel: TonePreference;
}

export interface Task {
  id: string;
  userId: string;
  title: string;
  notes: string | null;
  plannedDate: string | null;
  plannedTime: string | null;
  estimatedDurationMinutes: number;
  priority: TaskPriority;
  category: TaskCategory;
  repeatType: TaskRepeatType;
  isFrogTask: boolean;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
}

export interface TaskDraft {
  title: string;
  notes: string;
  plannedDate: string | null;
  plannedTime: string | null;
  estimatedDurationMinutes: number;
  priority: TaskPriority;
  category: TaskCategory;
  repeatType: TaskRepeatType;
  isFrogTask: boolean;
  status: TaskStatus;
}

export interface TaskLog {
  id: string;
  taskId: string;
  userId: string;
  actionType: string;
  actionTime: string;
  metadata: Record<string, unknown>;
}

export interface DailyReview {
  id: string;
  userId: string;
  reviewDate: string;
  plannedCount: number;
  completedCount: number;
  skippedCount: number;
  postponedCount: number;
  completionRate: number;
  summaryText: string;
  createdAt: string;
}

export interface MissedTaskReasonRecord {
  id: string;
  userId: string;
  taskId: string;
  reviewDate: string;
  reason: MissReason;
  note: string | null;
  createdAt: string;
}

export interface MissedReasonInput {
  reason: MissReason;
  note?: string;
}

export interface TimeBlockStat {
  key: "morning" | "afternoon" | "evening";
  label: string;
  completionRate: number;
}

export interface DailyPlanResult {
  scheduled: Task[];
  backlog: Task[];
  totalPlannedMinutes: number;
}

export interface NightReviewSummary {
  completionRate: number;
  completedCount: number;
  plannedCount: number;
  bestWindow: string;
  weakestWindow: string;
  suggestion: string;
  summaryText: string;
}

export interface StatsSnapshot {
  todayCompletionRate: number;
  last7DaysCompletionRate: number;
  streakCount: number;
  totalCompletedTasks: number;
  mostProductiveTimeBlock: string;
  mostCommonMissReason: string;
}
