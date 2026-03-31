import { getTasksForDate } from "@/utils/planning";
import { calculateCompletionRate, getMissReasonLabel } from "@/utils/review";
import {
  DailyReview,
  MissedTaskReasonRecord,
  StatsSnapshot,
  Task,
} from "@/types/domain";
import { TIME_BLOCKS } from "@/lib/constants";
import { addDays, minutesFromTime, toISODate } from "@/utils/date";

export function buildStatsSnapshot({
  tasks,
  reviews,
  reasons,
  today = toISODate(new Date()),
}: {
  tasks: Task[];
  reviews: DailyReview[];
  reasons: MissedTaskReasonRecord[];
  today?: string;
}): StatsSnapshot {
  const todayTasks = getTasksForDate(tasks, today);
  const todayCompletionRate = calculateCompletionRate(todayTasks);
  const sevenDayDates = Array.from({ length: 7 }, (_, index) => addDays(today, -index));
  const last7DaysCompletionRate = Math.round(
    sevenDayDates.reduce((sum, date) => {
      const review = reviews.find((item) => item.reviewDate === date);
      if (review) {
        return sum + review.completionRate;
      }

      return sum + calculateCompletionRate(getTasksForDate(tasks, date));
    }, 0) / 7,
  );

  let streakCount = 0;
  for (const date of sevenDayDates) {
    const review = reviews.find((item) => item.reviewDate === date);
    const completionRate = review?.completionRate ?? calculateCompletionRate(getTasksForDate(tasks, date));
    if (completionRate >= 60) {
      streakCount += 1;
    } else {
      break;
    }
  }

  const totalCompletedTasks =
    reviews.reduce((sum, review) => sum + review.completedCount, 0) ||
    tasks.filter((task) => task.status === "completed").length;

  const blockRates = TIME_BLOCKS.map((block) => {
    const scoped = tasks.filter((task) => {
      const minutes = minutesFromTime(task.plannedTime);
      return minutes >= block.start && minutes < block.end;
    });

    return {
      label: block.label,
      rate: calculateCompletionRate(scoped),
    };
  });

  const mostProductiveTimeBlock =
    blockRates.sort((left, right) => right.rate - left.rate)[0]?.label ?? "Not enough data";

  const missReasonFrequency = reasons.reduce<Record<string, number>>((accumulator, item) => {
    accumulator[item.reason] = (accumulator[item.reason] ?? 0) + 1;
    return accumulator;
  }, {});

  const mostCommonMissReasonKey = Object.entries(missReasonFrequency).sort(
    (left, right) => right[1] - left[1],
  )[0]?.[0];
  const mostCommonMissReason = mostCommonMissReasonKey
    ? getMissReasonLabel(mostCommonMissReasonKey)
    : "Not enough data";

  return {
    todayCompletionRate,
    last7DaysCompletionRate,
    streakCount,
    totalCompletedTasks,
    mostProductiveTimeBlock,
    mostCommonMissReason,
  };
}
