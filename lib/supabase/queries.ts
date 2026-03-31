import {
  DailyReview,
  MissedReasonInput,
  MissedTaskReasonRecord,
  Profile,
  ProfileDraft,
  Task,
  TaskDraft,
  TaskLog,
  TaskStatus,
} from "@/types/domain";
import { Database, Json } from "@/types/supabase";

import { supabase } from "./client";

type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];
type TaskRow = Database["public"]["Tables"]["tasks"]["Row"];
type TaskInsert = Database["public"]["Tables"]["tasks"]["Insert"];
type ReviewRow = Database["public"]["Tables"]["daily_reviews"]["Row"];
type MissedRow = Database["public"]["Tables"]["missed_task_reasons"]["Row"];
type TaskLogRow = Database["public"]["Tables"]["task_logs"]["Row"];

function mapProfile(row: ProfileRow): Profile {
  return {
    id: row.id,
    wakeTime: row.wake_time,
    sleepTime: row.sleep_time,
    mainGoal: row.main_goal as Profile["mainGoal"],
    dailyAvailableHours: row.daily_available_hours,
    tonePreference: row.tone_preference as Profile["tonePreference"],
    nightlyReviewTime: row.nightly_review_time,
    strictnessLevel: row.strictness_level as Profile["strictnessLevel"],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapTask(row: TaskRow): Task {
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    notes: row.notes,
    plannedDate: row.planned_date,
    plannedTime: row.planned_time,
    estimatedDurationMinutes: row.estimated_duration_minutes,
    priority: row.priority as Task["priority"],
    category: row.category as Task["category"],
    repeatType: row.repeat_type as Task["repeatType"],
    isFrogTask: row.is_frog_task,
    status: row.status as TaskStatus,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapReview(row: ReviewRow): DailyReview {
  return {
    id: row.id,
    userId: row.user_id,
    reviewDate: row.review_date,
    plannedCount: row.planned_count,
    completedCount: row.completed_count,
    skippedCount: row.skipped_count,
    postponedCount: row.postponed_count,
    completionRate: row.completion_rate,
    summaryText: row.summary_text,
    createdAt: row.created_at,
  };
}

function mapMissedReason(row: MissedRow): MissedTaskReasonRecord {
  return {
    id: row.id,
    userId: row.user_id,
    taskId: row.task_id,
    reviewDate: row.review_date,
    reason: row.reason as MissedTaskReasonRecord["reason"],
    note: row.note,
    createdAt: row.created_at,
  };
}

function mapTaskLog(row: TaskLogRow): TaskLog {
  return {
    id: row.id,
    taskId: row.task_id,
    userId: row.user_id,
    actionType: row.action_type,
    actionTime: row.action_time,
    metadata: (row.metadata as Record<string, unknown>) ?? {},
  };
}

export async function fetchProfile(userId: string) {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data ? mapProfile(data) : null;
}

export async function upsertProfile(userId: string, draft: ProfileDraft) {
  const payload: Database["public"]["Tables"]["profiles"]["Insert"] = {
    id: userId,
    wake_time: draft.wakeTime,
    sleep_time: draft.sleepTime,
    main_goal: draft.mainGoal,
    daily_available_hours: draft.dailyAvailableHours,
    tone_preference: draft.tonePreference,
    nightly_review_time: draft.nightlyReviewTime,
    strictness_level: draft.strictnessLevel,
  };

  const { data, error } = await supabase
    .from("profiles")
    .upsert(payload)
    .select("*")
    .single();

  if (error) {
    throw error;
  }

  return mapProfile(data);
}

export async function deleteProfile(userId: string) {
  const { error } = await supabase.from("profiles").delete().eq("id", userId);

  if (error) {
    throw error;
  }
}

export async function fetchTasks(userId: string) {
  const { data, error } = await supabase
    .from("tasks")
    .select("*")
    .eq("user_id", userId)
    .order("planned_date", { ascending: true, nullsFirst: false })
    .order("planned_time", { ascending: true, nullsFirst: false });

  if (error) {
    throw error;
  }

  return (data ?? []).map(mapTask);
}

export async function createTask(userId: string, draft: TaskDraft) {
  const payload: TaskInsert = {
    user_id: userId,
    title: draft.title.trim(),
    notes: draft.notes.trim() ? draft.notes.trim() : null,
    planned_date: draft.plannedDate,
    planned_time: draft.plannedTime,
    estimated_duration_minutes: draft.estimatedDurationMinutes,
    priority: draft.priority,
    category: draft.category,
    repeat_type: draft.repeatType,
    is_frog_task: draft.isFrogTask,
    status: draft.status,
  };

  const { data, error } = await supabase
    .from("tasks")
    .insert(payload)
    .select("*")
    .single();

  if (error) {
    throw error;
  }

  return mapTask(data);
}

export async function updateTask(taskId: string, patch: Partial<TaskDraft> & Partial<Pick<Task, "plannedDate" | "plannedTime">>) {
  const payload: Database["public"]["Tables"]["tasks"]["Update"] = {};

  if (patch.title !== undefined) payload.title = patch.title.trim();
  if (patch.notes !== undefined) payload.notes = patch.notes.trim() ? patch.notes.trim() : null;
  if (patch.plannedDate !== undefined) payload.planned_date = patch.plannedDate;
  if (patch.plannedTime !== undefined) payload.planned_time = patch.plannedTime;
  if (patch.estimatedDurationMinutes !== undefined) {
    payload.estimated_duration_minutes = patch.estimatedDurationMinutes;
  }
  if (patch.priority !== undefined) payload.priority = patch.priority;
  if (patch.category !== undefined) payload.category = patch.category;
  if (patch.repeatType !== undefined) payload.repeat_type = patch.repeatType;
  if (patch.isFrogTask !== undefined) payload.is_frog_task = patch.isFrogTask;
  if (patch.status !== undefined) payload.status = patch.status;

  const { data, error } = await supabase
    .from("tasks")
    .update(payload)
    .eq("id", taskId)
    .select("*")
    .single();

  if (error) {
    throw error;
  }

  return mapTask(data);
}

export async function bulkUpsertTasks(tasks: Array<Partial<Task> & Pick<Task, "id" | "userId" | "title">>) {
  if (!tasks.length) {
    return [];
  }

  const payload: TaskInsert[] = tasks.map((task) => ({
    id: task.id,
    user_id: task.userId,
    title: task.title,
    notes: task.notes ?? null,
    planned_date: task.plannedDate ?? null,
    planned_time: task.plannedTime ?? null,
    estimated_duration_minutes: task.estimatedDurationMinutes ?? 30,
    priority: task.priority ?? "medium",
    category: task.category ?? "custom",
    repeat_type: task.repeatType ?? "none",
    is_frog_task: task.isFrogTask ?? false,
    status: task.status ?? "pending",
  }));

  const { data, error } = await supabase
    .from("tasks")
    .upsert(payload)
    .select("*");

  if (error) {
    throw error;
  }

  return (data ?? []).map(mapTask);
}

export async function logTaskAction(
  userId: string,
  taskId: string,
  actionType: string,
  metadata: Json = {},
) {
  const { data, error } = await supabase
    .from("task_logs")
    .insert({
      user_id: userId,
      task_id: taskId,
      action_type: actionType,
      metadata,
    })
    .select("*")
    .single();

  if (error) {
    throw error;
  }

  return mapTaskLog(data);
}

export async function fetchTaskLogs(userId: string) {
  const { data, error } = await supabase
    .from("task_logs")
    .select("*")
    .eq("user_id", userId)
    .order("action_time", { ascending: false });

  if (error) {
    throw error;
  }

  return (data ?? []).map(mapTaskLog);
}

export async function fetchDailyReviews(userId: string) {
  const { data, error } = await supabase
    .from("daily_reviews")
    .select("*")
    .eq("user_id", userId)
    .order("review_date", { ascending: false });

  if (error) {
    throw error;
  }

  return (data ?? []).map(mapReview);
}

export async function createDailyReview(
  userId: string,
  review: Omit<DailyReview, "id" | "userId" | "createdAt">,
) {
  const { data, error } = await supabase
    .from("daily_reviews")
    .upsert({
      user_id: userId,
      review_date: review.reviewDate,
      planned_count: review.plannedCount,
      completed_count: review.completedCount,
      skipped_count: review.skippedCount,
      postponed_count: review.postponedCount,
      completion_rate: review.completionRate,
      summary_text: review.summaryText,
    }, {
      onConflict: "user_id,review_date",
    })
    .select("*")
    .single();

  if (error) {
    throw error;
  }

  return mapReview(data);
}

export async function fetchMissedTaskReasons(userId: string) {
  const { data, error } = await supabase
    .from("missed_task_reasons")
    .select("*")
    .eq("user_id", userId)
    .order("review_date", { ascending: false });

  if (error) {
    throw error;
  }

  return (data ?? []).map(mapMissedReason);
}

export async function insertMissedTaskReasons(
  userId: string,
  reviewDate: string,
  reasons: Record<string, MissedReasonInput>,
) {
  const payload: Database["public"]["Tables"]["missed_task_reasons"]["Insert"][] =
    Object.entries(reasons).map(([taskId, input]) => ({
      user_id: userId,
      task_id: taskId,
      review_date: reviewDate,
      reason: input.reason,
      note: input.note?.trim() ? input.note.trim() : null,
    }));

  if (!payload.length) {
    return [];
  }

  const { data, error } = await supabase
    .from("missed_task_reasons")
    .upsert(payload, {
      onConflict: "user_id,task_id,review_date",
    })
    .select("*");

  if (error) {
    throw error;
  }

  return (data ?? []).map(mapMissedReason);
}
