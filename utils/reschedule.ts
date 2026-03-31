import { PRIORITY_WEIGHT } from "@/lib/constants";
import {
  MissReason,
  MissedReasonInput,
  MissedTaskReasonRecord,
  Profile,
  Task,
} from "@/types/domain";
import { minutesFromTime, timeFromMinutes } from "@/utils/date";

export interface RescheduleResult {
  rescheduled: Task[];
  backlog: Task[];
  splitSuggestions: Record<string, string[]>;
}

export function suggestBetterTimeSlot(
  task: Task,
  profile: Profile,
  reason?: MissReason,
  history: MissedTaskReasonRecord[] = [],
) {
  const wake = minutesFromTime(profile.wakeTime);
  const sleep = minutesFromTime(profile.sleepTime);
  const current = minutesFromTime(task.plannedTime || profile.wakeTime);
  const repeatedWrongTiming = history.filter(
    (item) => item.taskId === task.id && item.reason === "wrong_timing",
  ).length;

  if (task.isFrogTask || task.priority === "critical") {
    return timeFromMinutes(Math.max(wake + 90, 8 * 60));
  }

  if (reason === "wrong_timing" || reason === "low_energy" || repeatedWrongTiming > 0) {
    return timeFromMinutes(Math.max(wake + 120, current - 120));
  }

  if (reason === "forgot") {
    return timeFromMinutes(Math.max(wake + 150, current - 60));
  }

  if (reason === "task_too_big") {
    return timeFromMinutes(Math.min(sleep - 240, Math.max(wake + 120, current)));
  }

  return timeFromMinutes(Math.min(sleep - 180, Math.max(wake + 135, current)));
}

export function rescheduleMissedTasks({
  missedTasks,
  reasons,
  profile,
  targetDate,
  history = [],
}: {
  missedTasks: Task[];
  reasons: Record<string, MissedReasonInput>;
  profile: Profile;
  targetDate: string;
  history?: MissedTaskReasonRecord[];
}): RescheduleResult {
  const ordered = [...missedTasks].sort((left, right) => {
    const leftScore = PRIORITY_WEIGHT[left.priority] + (left.isFrogTask ? 20 : 0);
    const rightScore = PRIORITY_WEIGHT[right.priority] + (right.isFrogTask ? 20 : 0);
    return rightScore - leftScore;
  });
  const capacity = Math.max(90, Math.round(profile.dailyAvailableHours * 60 * 0.7));
  let scheduledMinutes = 0;

  const rescheduled: Task[] = [];
  const backlog: Task[] = [];
  const splitSuggestions: Record<string, string[]> = {};

  for (const task of ordered) {
    const reason = reasons[task.id];
    const duration = Math.max(15, task.estimatedDurationMinutes);

    if (reason?.reason === "task_too_big" && duration >= 60) {
      splitSuggestions[task.id] = [
        `${task.title}: part 1`,
        `${task.title}: part 2`,
      ];
    }

    if (scheduledMinutes + duration > capacity && task.priority !== "critical") {
      backlog.push({
        ...task,
        plannedDate: null,
        plannedTime: null,
        status: "pending",
      });
      continue;
    }

    const nextTime = suggestBetterTimeSlot(task, profile, reason?.reason, history);
    rescheduled.push({
      ...task,
      plannedDate: targetDate,
      plannedTime: nextTime,
      status: "pending",
    });
    scheduledMinutes += duration;
  }

  return {
    rescheduled,
    backlog,
    splitSuggestions,
  };
}
