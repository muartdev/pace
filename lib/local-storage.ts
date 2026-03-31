import AsyncStorage from "@react-native-async-storage/async-storage";

import {
  DailyReview,
  MissedTaskReasonRecord,
  Profile,
  Task,
} from "@/types/domain";

export type AppAccessMode = "signed_out" | "guest" | "authenticated";

export const GUEST_USER_ID = "guest-local-user";

const STORAGE_KEYS = {
  guestMode: "nightly.guest.mode",
  guestProfile: "nightly.guest.profile",
  guestTasks: "nightly.guest.tasks",
  guestDailyReviews: "nightly.guest.dailyReviews",
  guestMissedReasons: "nightly.guest.missedReasons",
} as const;

async function readJson<T>(key: string, fallback: T): Promise<T> {
  const raw = await AsyncStorage.getItem(key);
  if (!raw) {
    return fallback;
  }

  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function writeJson<T>(key: string, value: T) {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

export async function getGuestModeEnabled() {
  return (await AsyncStorage.getItem(STORAGE_KEYS.guestMode)) === "true";
}

export async function setGuestModeEnabled(enabled: boolean) {
  if (enabled) {
    await AsyncStorage.setItem(STORAGE_KEYS.guestMode, "true");
    return;
  }

  await AsyncStorage.removeItem(STORAGE_KEYS.guestMode);
}

export async function loadGuestProfile() {
  return readJson<Profile | null>(STORAGE_KEYS.guestProfile, null);
}

export async function saveGuestProfile(profile: Profile) {
  await writeJson(STORAGE_KEYS.guestProfile, profile);
}

export async function clearGuestProfile() {
  await AsyncStorage.removeItem(STORAGE_KEYS.guestProfile);
}

export async function loadGuestTasks() {
  return readJson<Task[]>(STORAGE_KEYS.guestTasks, []);
}

export async function saveGuestTasks(tasks: Task[]) {
  await writeJson(STORAGE_KEYS.guestTasks, tasks);
}

export async function loadGuestDailyReviews() {
  return readJson<DailyReview[]>(STORAGE_KEYS.guestDailyReviews, []);
}

export async function saveGuestDailyReviews(reviews: DailyReview[]) {
  await writeJson(STORAGE_KEYS.guestDailyReviews, reviews);
}

export async function loadGuestMissedReasons() {
  return readJson<MissedTaskReasonRecord[]>(STORAGE_KEYS.guestMissedReasons, []);
}

export async function saveGuestMissedReasons(reasons: MissedTaskReasonRecord[]) {
  await writeJson(STORAGE_KEYS.guestMissedReasons, reasons);
}
