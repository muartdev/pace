import { PRIORITY_WEIGHT } from "@/lib/constants";
import {
  DailyPlanResult,
  MissedTaskReasonRecord,
  Profile,
  Task,
} from "@/types/domain";
import {
  addDays,
  isDateInPast,
  minutesFromTime,
  sortTasksByPlan,
  timeFromMinutes,
  toISODate,
} from "@/utils/date";

const SLOT_BUFFER_MINUTES = 15;

export function getTasksForDate(tasks: Task[], targetDate: string) {
  return sortTasksByPlan(
    tasks.filter((task) => task.plannedDate === targetDate),
  );
}

function getRealisticCapacity(profile: Profile) {
  const hardCap = Math.round(profile.dailyAvailableHours * 60);
  return Math.max(120, Math.round(hardCap * 0.85));
}

function getDayWindow(profile: Profile, historicalReasons: MissedTaskReasonRecord[], tasks: Task[]) {
  const wake = minutesFromTime(profile.wakeTime);
  const sleep = minutesFromTime(profile.sleepTime);
  const wrongTimingCount = historicalReasons.filter((item) => {
    if (item.reason !== "wrong_timing" && item.reason !== "low_energy") {
      return false;
    }

    const task = tasks.find((candidate) => candidate.id === item.taskId);
    return minutesFromTime(task?.plannedTime) >= 18 * 60;
  }).length;

  return {
    start: Math.max(wake + 45, 7 * 60),
    end: wrongTimingCount >= 2 ? sleep - 150 : sleep - 75,
  };
}

function sortCandidates(
  tasks: Task[],
  targetDate: string,
  historicalReasons: MissedTaskReasonRecord[],
) {
  const repetitiveSkipIds = new Set(
    historicalReasons
      .filter((reason) => reason.reason === "procrastinated" || reason.reason === "forgot")
      .map((reason) => reason.taskId),
  );

  return [...tasks].sort((left, right) => {
    const leftOverdue = left.plannedDate && left.plannedDate < targetDate ? 1 : 0;
    const rightOverdue = right.plannedDate && right.plannedDate < targetDate ? 1 : 0;

    const leftScore =
      PRIORITY_WEIGHT[left.priority] +
      (left.isFrogTask ? 22 : 0) +
      (left.repeatType !== "none" ? 12 : 0) +
      (leftOverdue ? 14 : 0) -
      (repetitiveSkipIds.has(left.id) && left.priority === "low" ? 18 : 0);

    const rightScore =
      PRIORITY_WEIGHT[right.priority] +
      (right.isFrogTask ? 22 : 0) +
      (right.repeatType !== "none" ? 12 : 0) +
      (rightOverdue ? 14 : 0) -
      (repetitiveSkipIds.has(right.id) && right.priority === "low" ? 18 : 0);

    if (leftScore !== rightScore) {
      return rightScore - leftScore;
    }

    return left.createdAt.localeCompare(right.createdAt);
  });
}

export function suggestDailyPlan({
  tasks,
  profile,
  targetDate = toISODate(new Date()),
  historicalReasons = [],
}: {
  tasks: Task[];
  profile: Profile;
  targetDate?: string;
  historicalReasons?: MissedTaskReasonRecord[];
}): DailyPlanResult {
  const candidates = sortCandidates(
    tasks.filter((task) => {
      if (task.status === "completed") {
        return false;
      }

      if (!task.plannedDate) {
        return true;
      }

      return task.plannedDate <= targetDate || isDateInPast(task.plannedDate);
    }),
    targetDate,
    historicalReasons,
  );

  const capacity = getRealisticCapacity(profile);
  const { start, end } = getDayWindow(profile, historicalReasons, tasks);

  const scheduled: Task[] = [];
  const backlog: Task[] = [];
  let cursor = start;
  let totalPlannedMinutes = 0;
  let frogPlaced = false;

  for (const task of candidates) {
    const duration = Math.max(15, task.estimatedDurationMinutes);

    if (totalPlannedMinutes + duration > capacity) {
      backlog.push({
        ...task,
        plannedDate: task.repeatType === "daily" ? addDays(targetDate, 1) : null,
        plannedTime: null,
        status: "pending",
      });
      continue;
    }

    let plannedMinutes = cursor;
    if ((task.isFrogTask || task.priority === "critical") && !frogPlaced) {
      plannedMinutes = Math.max(start, minutesFromTime(profile.wakeTime) + 90);
      frogPlaced = true;
    }

    if (plannedMinutes + duration > end) {
      backlog.push({
        ...task,
        plannedDate: null,
        plannedTime: null,
        status: "pending",
      });
      continue;
    }

    scheduled.push({
      ...task,
      plannedDate: targetDate,
      plannedTime: timeFromMinutes(plannedMinutes),
      status: task.status === "in_progress" ? "in_progress" : "pending",
    });

    totalPlannedMinutes += duration;
    cursor = plannedMinutes + duration + SLOT_BUFFER_MINUTES;
  }

  return {
    scheduled: sortTasksByPlan(scheduled),
    backlog,
    totalPlannedMinutes,
  };
}
