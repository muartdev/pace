import { Task } from "@/types/domain";

const TWO_DIGIT = new Intl.NumberFormat("en-US", {
  minimumIntegerDigits: 2,
  useGrouping: false,
});

export function pad(value: number) {
  return TWO_DIGIT.format(value);
}

export function toISODate(input: Date | string = new Date()) {
  const date = typeof input === "string" ? new Date(input) : input;
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function formatDisplayDate(input: Date | string = new Date()) {
  const date = typeof input === "string" ? new Date(input) : input;
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(date);
}

export function formatShortDate(input: Date | string) {
  const date = typeof input === "string" ? new Date(input) : input;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(date);
}

export function addDays(input: Date | string, amount: number) {
  const date = typeof input === "string" ? new Date(input) : new Date(input);
  date.setDate(date.getDate() + amount);
  return toISODate(date);
}

export function minutesFromTime(time: string | null | undefined) {
  if (!time) {
    return 0;
  }

  const [hour, minute] = time.split(":").map(Number);
  return hour * 60 + minute;
}

export function timeFromMinutes(totalMinutes: number) {
  const normalized = Math.max(0, Math.min(totalMinutes, 23 * 60 + 59));
  const hours = Math.floor(normalized / 60);
  const minutes = normalized % 60;
  return `${pad(hours)}:${pad(minutes)}`;
}

export function formatTimeLabel(time: string | null | undefined) {
  if (!time) {
    return "Unscheduled";
  }

  const [hourString, minuteString] = time.split(":");
  const hours = Number(hourString);
  const minutes = Number(minuteString);
  const suffix = hours >= 12 ? "PM" : "AM";
  const normalizedHours = hours % 12 === 0 ? 12 : hours % 12;
  return `${normalizedHours}:${pad(minutes)} ${suffix}`;
}

export function getGreetingByTime(date = new Date()) {
  const hour = date.getHours();

  if (hour < 12) {
    return "Morning";
  }

  if (hour < 18) {
    return "Afternoon";
  }

  return "Evening";
}

export function sortTasksByPlan(tasks: Task[]) {
  return [...tasks].sort((left, right) => {
    const leftTime = minutesFromTime(left.plannedTime);
    const rightTime = minutesFromTime(right.plannedTime);

    if (leftTime !== rightTime) {
      return leftTime - rightTime;
    }

    return left.createdAt.localeCompare(right.createdAt);
  });
}

export function isDateInPast(date: string | null) {
  if (!date) {
    return false;
  }

  return date < toISODate(new Date());
}

export function ensureTimeFormat(value: string) {
  if (!/^\d{2}:\d{2}$/.test(value)) {
    return false;
  }

  const [hours, minutes] = value.split(":").map(Number);
  return hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59;
}

export function ensureDateFormat(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}
