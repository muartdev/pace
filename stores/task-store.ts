import { create } from "zustand";

import {
  bulkUpsertTasks as bulkUpsertRemoteTasks,
  createDailyReview as createRemoteDailyReview,
  createTask as createRemoteTask,
  fetchDailyReviews as fetchRemoteDailyReviews,
  fetchMissedTaskReasons as fetchRemoteMissedTaskReasons,
  fetchTasks as fetchRemoteTasks,
  insertMissedTaskReasons as insertRemoteMissedTaskReasons,
  logTaskAction as logRemoteTaskAction,
  updateTask as updateRemoteTask,
} from "@/lib/supabase/queries";
import {
  GUEST_USER_ID,
  loadGuestDailyReviews,
  loadGuestMissedReasons,
  loadGuestTasks,
  saveGuestDailyReviews,
  saveGuestMissedReasons,
  saveGuestTasks,
} from "@/lib/local-storage";
import {
  DailyReview,
  MissedReasonInput,
  MissedTaskReasonRecord,
  Profile,
  Task,
  TaskDraft,
  TaskStatus,
} from "@/types/domain";
import { Json } from "@/types/supabase";
import { buildDemoTasks } from "@/utils/demo-data";
import { addDays, toISODate } from "@/utils/date";
import { getTasksForDate, suggestDailyPlan } from "@/utils/planning";
import { buildNightReviewSummary } from "@/utils/review";
import { rescheduleMissedTasks } from "@/utils/reschedule";

interface NightReviewResult {
  summaryText: string;
  splitSuggestions: Record<string, string[]>;
}

interface TaskState {
  tasks: Task[];
  dailyReviews: DailyReview[];
  missedReasons: MissedTaskReasonRecord[];
  isLoading: boolean;
  error: string | null;
  hydrateUserData: (userId: string) => Promise<void>;
  createTask: (userId: string, draft: TaskDraft) => Promise<Task>;
  updateTask: (taskId: string, patch: Partial<TaskDraft>) => Promise<Task>;
  setTaskStatus: (
    userId: string,
    taskId: string,
    status: TaskStatus,
    metadata?: Json,
  ) => Promise<Task>;
  postponeTask: (userId: string, taskId: string) => Promise<Task>;
  generateDailyPlan: (
    userId: string,
    profile: Profile,
    targetDate: string,
  ) => Promise<void>;
  completeNightReview: (
    userId: string,
    profile: Profile,
    reviewDate: string,
    reasons: Record<string, MissedReasonInput>,
  ) => Promise<NightReviewResult>;
  seedDemoData: (userId: string, baseDate?: string) => Promise<void>;
  clear: () => void;
}

function isGuestUser(userId: string) {
  return userId === GUEST_USER_ID;
}

function nowIso() {
  return new Date().toISOString();
}

function createLocalId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function replaceTask(tasks: Task[], task: Task) {
  const index = tasks.findIndex((entry) => entry.id === task.id);
  if (index === -1) {
    return [task, ...tasks];
  }

  return tasks.map((entry) => (entry.id === task.id ? task : entry));
}

function mergeTasks(current: Task[], next: Task[]) {
  return next.reduce((accumulator, task) => replaceTask(accumulator, task), current);
}

function buildLocalTask(userId: string, draft: TaskDraft): Task {
  const timestamp = nowIso();
  return {
    id: createLocalId("task"),
    userId,
    title: draft.title.trim(),
    notes: draft.notes.trim() ? draft.notes.trim() : null,
    plannedDate: draft.plannedDate,
    plannedTime: draft.plannedTime,
    estimatedDurationMinutes: draft.estimatedDurationMinutes,
    priority: draft.priority,
    category: draft.category,
    repeatType: draft.repeatType,
    isFrogTask: draft.isFrogTask,
    status: draft.status,
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

function applyTaskPatch(task: Task, patch: Partial<TaskDraft>): Task {
  return {
    ...task,
    title: patch.title !== undefined ? patch.title.trim() : task.title,
    notes:
      patch.notes !== undefined
        ? patch.notes.trim()
          ? patch.notes.trim()
          : null
        : task.notes,
    plannedDate: patch.plannedDate !== undefined ? patch.plannedDate : task.plannedDate,
    plannedTime: patch.plannedTime !== undefined ? patch.plannedTime : task.plannedTime,
    estimatedDurationMinutes:
      patch.estimatedDurationMinutes !== undefined
        ? patch.estimatedDurationMinutes
        : task.estimatedDurationMinutes,
    priority: patch.priority ?? task.priority,
    category: patch.category ?? task.category,
    repeatType: patch.repeatType ?? task.repeatType,
    isFrogTask: patch.isFrogTask ?? task.isFrogTask,
    status: patch.status ?? task.status,
    updatedAt: nowIso(),
  };
}

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: [],
  dailyReviews: [],
  missedReasons: [],
  isLoading: false,
  error: null,
  hydrateUserData: async (userId) => {
    set({ isLoading: true, error: null });
    try {
      const [tasks, dailyReviews, missedReasons] = isGuestUser(userId)
        ? await Promise.all([
            loadGuestTasks(),
            loadGuestDailyReviews(),
            loadGuestMissedReasons(),
          ])
        : await Promise.all([
            fetchRemoteTasks(userId),
            fetchRemoteDailyReviews(userId),
            fetchRemoteMissedTaskReasons(userId),
          ]);

      set({ tasks, dailyReviews, missedReasons, isLoading: false });
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : "Unable to load tasks.",
      });
    }
  },
  createTask: async (userId, draft) => {
    set({ isLoading: true, error: null });
    try {
      const task = isGuestUser(userId)
        ? buildLocalTask(userId, draft)
        : await createRemoteTask(userId, draft);

      if (isGuestUser(userId)) {
        const nextTasks = replaceTask(get().tasks, task);
        await saveGuestTasks(nextTasks);
        set({
          tasks: nextTasks,
          isLoading: false,
        });
        return task;
      }

      await logRemoteTaskAction(userId, task.id, "created", {
        plannedDate: task.plannedDate,
        plannedTime: task.plannedTime,
      });
      set((state) => ({
        tasks: replaceTask(state.tasks, task),
        isLoading: false,
      }));
      return task;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to create task.";
      set({ isLoading: false, error: message });
      throw new Error(message);
    }
  },
  updateTask: async (taskId, patch) => {
    set({ isLoading: true, error: null });
    try {
      const existingTask = get().tasks.find((entry) => entry.id === taskId);
      if (!existingTask) {
        throw new Error("Task not found.");
      }

      if (isGuestUser(existingTask.userId)) {
        const task = applyTaskPatch(existingTask, patch);
        const nextTasks = replaceTask(get().tasks, task);
        await saveGuestTasks(nextTasks);
        set({
          tasks: nextTasks,
          isLoading: false,
        });
        return task;
      }

      const task = await updateRemoteTask(taskId, patch);
      set((state) => ({
        tasks: replaceTask(state.tasks, task),
        isLoading: false,
      }));
      return task;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to update task.";
      set({ isLoading: false, error: message });
      throw new Error(message);
    }
  },
  setTaskStatus: async (userId, taskId, status, metadata = {}) => {
    set({ isLoading: true, error: null });
    try {
      if (isGuestUser(userId)) {
        const task = await get().updateTask(taskId, { status });
        return task;
      }

      const task = await updateRemoteTask(taskId, { status });
      await logRemoteTaskAction(userId, taskId, status, metadata);
      set((state) => ({
        tasks: replaceTask(state.tasks, task),
        isLoading: false,
      }));
      return task;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to change task status.";
      set({ isLoading: false, error: message });
      throw new Error(message);
    }
  },
  postponeTask: async (userId, taskId) => {
    const task = get().tasks.find((entry) => entry.id === taskId);
    if (!task) {
      throw new Error("Task not found.");
    }

    const nextDate = addDays(task.plannedDate ?? toISODate(new Date()), 1);
    set({ isLoading: true, error: null });

    try {
      if (isGuestUser(userId)) {
        const updated = await get().updateTask(taskId, {
          status: "postponed",
          plannedDate: nextDate,
          plannedTime: task.plannedTime,
        });
        return updated;
      }

      const updated = await updateRemoteTask(taskId, {
        status: "postponed",
        plannedDate: nextDate,
        plannedTime: task.plannedTime,
      });
      await logRemoteTaskAction(userId, taskId, "postponed", {
        from: task.plannedDate,
        to: nextDate,
      });
      set((state) => ({
        tasks: replaceTask(state.tasks, updated),
        isLoading: false,
      }));
      return updated;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to postpone task.";
      set({ isLoading: false, error: message });
      throw new Error(message);
    }
  },
  generateDailyPlan: async (userId, profile, targetDate) => {
    const state = get();
    const result = suggestDailyPlan({
      tasks: state.tasks,
      profile,
      targetDate,
      historicalReasons: state.missedReasons,
    });

    const updates = [...result.scheduled, ...result.backlog];
    if (!updates.length) {
      return;
    }

    set({ isLoading: true, error: null });
    try {
      if (isGuestUser(userId)) {
        const saved = mergeTasks(state.tasks, updates).map((task) =>
          updates.find((candidate) => candidate.id === task.id) ?? task,
        );
        await saveGuestTasks(saved);
        set({
          tasks: saved,
          isLoading: false,
        });
        return;
      }

      const saved = await bulkUpsertRemoteTasks(updates);
      await Promise.all(
        result.scheduled.map((task) =>
          logRemoteTaskAction(userId, task.id, "planned", {
            plannedDate: task.plannedDate,
            plannedTime: task.plannedTime,
          }),
        ),
      );
      set((current) => ({
        tasks: mergeTasks(current.tasks, saved),
        isLoading: false,
      }));
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : "Unable to plan the day.",
      });
      throw error;
    }
  },
  completeNightReview: async (userId, profile, reviewDate, reasons) => {
    const state = get();
    const todaysTasks = getTasksForDate(state.tasks, reviewDate);
    const unfinishedTasks = todaysTasks.filter((task) => task.status !== "completed");
    const normalizedReasons = unfinishedTasks.reduce<Record<string, MissedReasonInput>>(
      (accumulator, task) => {
        accumulator[task.id] = reasons[task.id] ?? { reason: "other" };
        return accumulator;
      },
      {},
    );

    const summary = buildNightReviewSummary(todaysTasks, normalizedReasons);
    const nextDate = addDays(reviewDate, 1);
    const reschedule = rescheduleMissedTasks({
      missedTasks: unfinishedTasks,
      reasons: normalizedReasons,
      profile,
      targetDate: nextDate,
      history: state.missedReasons,
    });

    set({ isLoading: true, error: null });
    try {
      const repeatTasks = todaysTasks.filter((task) => {
        if (task.status !== "completed" || task.repeatType === "none") {
          return false;
        }

        const expectedDate = task.repeatType === "daily" ? nextDate : addDays(reviewDate, 7);
        return !state.tasks.some(
          (existingTask) =>
            existingTask.title === task.title &&
            existingTask.repeatType === task.repeatType &&
            existingTask.plannedDate === expectedDate,
        );
      });

      if (isGuestUser(userId)) {
        const reviewTimestamp = nowIso();
        const review: DailyReview = {
          id: createLocalId("review"),
          userId,
          reviewDate,
          plannedCount: summary.plannedCount,
          completedCount: summary.completedCount,
          skippedCount: todaysTasks.filter((task) => task.status === "skipped").length,
          postponedCount: todaysTasks.filter((task) => task.status === "postponed").length,
          completionRate: summary.completionRate,
          summaryText: summary.summaryText,
          createdAt: reviewTimestamp,
        };
        const reasonRows: MissedTaskReasonRecord[] = Object.entries(normalizedReasons).map(
          ([taskId, input]) => ({
            id: createLocalId("reason"),
            userId,
            taskId,
            reviewDate,
            reason: input.reason,
            note: input.note?.trim() ? input.note.trim() : null,
            createdAt: reviewTimestamp,
          }),
        );
        const createdRepeats: Task[] = repeatTasks.map((task) => {
          const plannedDate =
            task.repeatType === "daily" ? nextDate : addDays(reviewDate, 7);
          return {
            ...task,
            id: createLocalId("task"),
            plannedDate,
            status: "pending",
            createdAt: reviewTimestamp,
            updatedAt: reviewTimestamp,
          };
        });
        const mergedTasks = mergeTasks(state.tasks, [
          ...reschedule.rescheduled,
          ...reschedule.backlog,
          ...createdRepeats,
        ]);
        const nextReviews = [
          review,
          ...state.dailyReviews.filter((item) => item.reviewDate !== reviewDate),
        ];
        const nextReasons = [
          ...reasonRows,
          ...state.missedReasons.filter(
            (item) =>
              !(
                item.reviewDate === reviewDate &&
                reasonRows.some((entry) => entry.taskId === item.taskId)
              ),
          ),
        ];

        await Promise.all([
          saveGuestTasks(mergedTasks),
          saveGuestDailyReviews(nextReviews),
          saveGuestMissedReasons(nextReasons),
        ]);

        set({
          dailyReviews: nextReviews,
          missedReasons: nextReasons,
          tasks: mergedTasks,
          isLoading: false,
        });

        return {
          summaryText: summary.summaryText,
          splitSuggestions: reschedule.splitSuggestions,
        };
      }

      const [review, reasonRows, movedTasks] = await Promise.all([
        createRemoteDailyReview(userId, {
          reviewDate,
          plannedCount: summary.plannedCount,
          completedCount: summary.completedCount,
          skippedCount: todaysTasks.filter((task) => task.status === "skipped").length,
          postponedCount: todaysTasks.filter((task) => task.status === "postponed").length,
          completionRate: summary.completionRate,
          summaryText: summary.summaryText,
        }),
        insertRemoteMissedTaskReasons(userId, reviewDate, normalizedReasons),
        bulkUpsertRemoteTasks([...reschedule.rescheduled, ...reschedule.backlog]),
      ]);

      const createdRepeats: Task[] = [];
      for (const task of repeatTasks) {
        const plannedDate = task.repeatType === "daily" ? nextDate : addDays(reviewDate, 7);
        const duplicate = await createRemoteTask(userId, {
          title: task.title,
          notes: task.notes ?? "",
          plannedDate,
          plannedTime: task.plannedTime,
          estimatedDurationMinutes: task.estimatedDurationMinutes,
          priority: task.priority,
          category: task.category,
          repeatType: task.repeatType,
          isFrogTask: task.isFrogTask,
          status: "pending",
        });
        createdRepeats.push(duplicate);
      }

      await Promise.all(
        unfinishedTasks.map((task) =>
          logRemoteTaskAction(
            userId,
            task.id,
            "night_reviewed",
            normalizedReasons[task.id] as unknown as Json,
          ),
        ),
      );

      set((current) => ({
        dailyReviews: [review, ...current.dailyReviews.filter((item) => item.id !== review.id)],
        missedReasons: [...reasonRows, ...current.missedReasons],
        tasks: mergeTasks(current.tasks, [...movedTasks, ...createdRepeats]),
        isLoading: false,
      }));

      return {
        summaryText: summary.summaryText,
        splitSuggestions: reschedule.splitSuggestions,
      };
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to complete night review.";
      set({ isLoading: false, error: message });
      throw new Error(message);
    }
  },
  seedDemoData: async (userId, baseDate = toISODate(new Date())) => {
    set({ isLoading: true, error: null });
    try {
      const createdTasks: Task[] = [];
      for (const draft of buildDemoTasks(baseDate)) {
        const task = await get().createTask(userId, draft);
        createdTasks.push(task);
      }
      if (isGuestUser(userId)) {
        await saveGuestTasks(mergeTasks(get().tasks, createdTasks));
      }
      set((state) => ({
        tasks: mergeTasks(state.tasks, createdTasks),
        isLoading: false,
      }));
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to seed demo data.";
      set({ isLoading: false, error: message });
      throw new Error(message);
    }
  },
  clear: () =>
    set({
      tasks: [],
      dailyReviews: [],
      missedReasons: [],
      isLoading: false,
      error: null,
    }),
}));
