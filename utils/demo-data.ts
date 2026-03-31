import { ProfileDraft, TaskDraft } from "@/types/domain";
import { addDays, toISODate } from "@/utils/date";

export const demoProfile: ProfileDraft = {
  wakeTime: "07:00",
  sleepTime: "23:15",
  mainGoal: "work",
  dailyAvailableHours: 6,
  tonePreference: "balanced",
  nightlyReviewTime: "21:30",
  strictnessLevel: "balanced",
};

export function buildDemoTasks(baseDate = toISODate(new Date())): TaskDraft[] {
  return [
    {
      title: "Deep work block",
      notes: "Work on the hardest project item before lunch.",
      plannedDate: baseDate,
      plannedTime: "09:00",
      estimatedDurationMinutes: 90,
      priority: "critical",
      category: "work",
      repeatType: "none",
      isFrogTask: true,
      status: "pending",
    },
    {
      title: "Walk and reset",
      notes: "20 minute outdoor reset.",
      plannedDate: baseDate,
      plannedTime: "12:30",
      estimatedDurationMinutes: 30,
      priority: "medium",
      category: "health",
      repeatType: "daily",
      isFrogTask: false,
      status: "pending",
    },
    {
      title: "Admin clean-up",
      notes: "Close small loops and messages.",
      plannedDate: baseDate,
      plannedTime: "16:00",
      estimatedDurationMinutes: 45,
      priority: "medium",
      category: "work",
      repeatType: "none",
      isFrogTask: false,
      status: "pending",
    },
    {
      title: "Read 20 pages",
      notes: "Keep the routine alive even on busy days.",
      plannedDate: addDays(baseDate, 1),
      plannedTime: "20:30",
      estimatedDurationMinutes: 30,
      priority: "low",
      category: "study",
      repeatType: "daily",
      isFrogTask: false,
      status: "pending",
    },
    {
      title: "Stretch and shutdown",
      notes: "Short mobility and a clean desk.",
      plannedDate: null,
      plannedTime: null,
      estimatedDurationMinutes: 20,
      priority: "low",
      category: "life",
      repeatType: "daily",
      isFrogTask: false,
      status: "pending",
    },
  ];
}
