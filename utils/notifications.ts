import * as Notifications from "expo-notifications";

import { Profile, Task, TonePreference } from "@/types/domain";
import { sortTasksByPlan } from "@/utils/date";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

type NotificationKind = "morning" | "task_soon" | "task_now" | "night_review";

function getBody(
  tone: TonePreference,
  kind: NotificationKind,
  taskTitle?: string,
) {
  const copy: Record<TonePreference, Record<NotificationKind, string>> = {
    soft: {
      morning: "Take a minute to check the shape of your day.",
      task_soon: taskTitle
        ? `${taskTitle} is coming up soon. Ease into it.`
        : "A planned task is coming up soon.",
      task_now: taskTitle
        ? `Ready to begin ${taskTitle}?`
        : "Ready to begin your first task?",
      night_review: "Tonight’s review is ready when you are.",
    },
    balanced: {
      morning: "Check today’s plan and tighten the important parts.",
      task_soon: taskTitle
        ? `${taskTitle} starts in 10 minutes.`
        : "Your planned task starts soon.",
      task_now: taskTitle
        ? `${taskTitle} starts now.`
        : "Your planned task starts now.",
      night_review: "Time to review the day and reset tomorrow.",
    },
    strict: {
      morning: "Open Pace and lock in the day before it drifts.",
      task_soon: taskTitle
        ? `${taskTitle} starts in 10 minutes. Be ready.`
        : "Your planned task starts in 10 minutes.",
      task_now: taskTitle
        ? `You scheduled ${taskTitle}. Start now.`
        : "You scheduled this. Start now.",
      night_review: "Review the day now. Do not carry vague plans into tomorrow.",
    },
  };

  return copy[tone][kind];
}

function toTriggerDate(date: string, time: string, offsetMinutes = 0) {
  const [year, month, day] = date.split("-").map(Number);
  const [hours, minutes] = time.split(":").map(Number);
  const triggerDate = new Date(year, month - 1, day, hours, minutes);
  triggerDate.setMinutes(triggerDate.getMinutes() + offsetMinutes);
  return triggerDate;
}

export async function requestNotificationPermissions() {
  const settings = await Notifications.getPermissionsAsync();
  if (settings.granted) {
    return true;
  }

  const nextSettings = await Notifications.requestPermissionsAsync();
  return nextSettings.granted;
}

export async function rescheduleLocalNotifications(profile: Profile, tasks: Task[]) {
  const granted = await requestNotificationPermissions();
  if (!granted) {
    return;
  }

  await Notifications.cancelAllScheduledNotificationsAsync();

  const [wakeHour, wakeMinute] = profile.wakeTime.split(":").map(Number);
  const [reviewHour, reviewMinute] = profile.nightlyReviewTime.split(":").map(Number);

  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Pace",
      body: getBody(profile.tonePreference, "morning"),
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: wakeHour,
      minute: wakeMinute,
    },
  });

  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Pace",
      body: getBody(profile.tonePreference, "night_review"),
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: reviewHour,
      minute: reviewMinute,
    },
  });

  const upcomingTasks = sortTasksByPlan(
    tasks.filter(
      (task) =>
        !!task.plannedDate &&
        !!task.plannedTime &&
        (task.status === "pending" || task.status === "in_progress"),
    ),
  ).slice(0, 6);

  const now = Date.now();
  for (const task of upcomingTasks) {
    const start = toTriggerDate(task.plannedDate!, task.plannedTime!);
    if (start.getTime() <= now) {
      continue;
    }

    const soon = toTriggerDate(task.plannedDate!, task.plannedTime!, -10);
    if (soon.getTime() > now) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: "Pace",
          body: getBody(profile.tonePreference, "task_soon", task.title),
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: soon,
        },
      });
    }

    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Pace",
        body: getBody(profile.tonePreference, "task_now", task.title),
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: start,
      },
    });
  }
}
