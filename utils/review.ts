import { MISS_REASON_OPTIONS, TIME_BLOCKS } from "@/lib/constants";
import {
  MissedReasonInput,
  NightReviewSummary,
  Task,
  TimeBlockStat,
} from "@/types/domain";
import { minutesFromTime } from "@/utils/date";

export function calculateCompletionRate(tasks: Task[]) {
  if (!tasks.length) {
    return 0;
  }

  const completed = tasks.filter((task) => task.status === "completed").length;
  return Math.round((completed / tasks.length) * 100);
}

function buildTimeBlockStats(tasks: Task[]): TimeBlockStat[] {
  return TIME_BLOCKS.map((block) => {
    const scoped = tasks.filter((task) => {
      const plannedMinutes = minutesFromTime(task.plannedTime);
      return plannedMinutes >= block.start && plannedMinutes < block.end;
    });

    return {
      key: block.key,
      label: block.label,
      completionRate: calculateCompletionRate(scoped),
    };
  });
}

function getSuggestion(tasks: Task[], reasons: Record<string, MissedReasonInput>) {
  if (!tasks.length) {
    return "Keep the streak going with another realistic day.";
  }

  const frequencies = Object.values(reasons).reduce<Record<string, number>>((accumulator, entry) => {
    accumulator[entry.reason] = (accumulator[entry.reason] ?? 0) + 1;
    return accumulator;
  }, {});

  const dominantReason = Object.entries(frequencies).sort((left, right) => right[1] - left[1])[0]?.[0];

  switch (dominantReason) {
    case "wrong_timing":
      return "Tomorrow, move your hardest unfinished task earlier.";
    case "task_too_big":
      return "Tomorrow, split the heaviest task into smaller wins.";
    case "low_energy":
      return "Tomorrow, protect the evening by planning less after dinner.";
    case "no_time":
      return "Tomorrow, cut the list down before adding anything new.";
    case "forgot":
      return "Tomorrow, rely on one strong reminder and a cleaner task list.";
    case "procrastinated":
      return "Tomorrow, start with the frog task before momentum fades.";
    default:
      return "Tomorrow, keep the plan realistic and leave space for recovery.";
  }
}

function describeWindow(block: TimeBlockStat | undefined, emptyLabel: string) {
  if (!block || Number.isNaN(block.completionRate)) {
    return emptyLabel;
  }

  return `${block.label.toLowerCase()}`;
}

export function buildNightReviewSummary(
  tasks: Task[],
  reasons: Record<string, MissedReasonInput> = {},
): NightReviewSummary {
  const plannedCount = tasks.length;
  const completedCount = tasks.filter((task) => task.status === "completed").length;
  const completionRate = calculateCompletionRate(tasks);
  const windows = buildTimeBlockStats(tasks).filter((block) => block.completionRate > 0);
  const sortedWindows = [...windows].sort((left, right) => right.completionRate - left.completionRate);
  const bestWindow = describeWindow(sortedWindows[0], "No clear pattern");
  const weakestWindow = describeWindow(sortedWindows[sortedWindows.length - 1], "No weak spot yet");
  const suggestion = getSuggestion(tasks, reasons);

  return {
    completionRate,
    plannedCount,
    completedCount,
    bestWindow,
    weakestWindow,
    suggestion,
    summaryText: `You completed ${completedCount} of ${plannedCount} tasks today. Your strongest window was ${bestWindow}. Your weakest window was ${weakestWindow}. ${suggestion}`,
  };
}

export function getMissReasonLabel(value: string) {
  return MISS_REASON_OPTIONS.find((option) => option.value === value)?.label ?? "Unknown";
}
