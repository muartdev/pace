import { create } from "zustand";

import {
  clearGuestProfile,
  GUEST_USER_ID,
  loadGuestProfile,
  saveGuestProfile,
} from "@/lib/local-storage";
import { deleteProfile, fetchProfile, upsertProfile } from "@/lib/supabase/queries";
import { Profile, ProfileDraft } from "@/types/domain";

interface ProfileState {
  profile: Profile | null;
  isLoading: boolean;
  error: string | null;
  fetchProfile: (userId: string) => Promise<Profile | null>;
  saveProfile: (userId: string, draft: ProfileDraft) => Promise<Profile>;
  resetOnboarding: (userId: string) => Promise<void>;
  clear: () => void;
}

export const useProfileStore = create<ProfileState>((set) => ({
  profile: null,
  isLoading: false,
  error: null,
  fetchProfile: async (userId) => {
    set({ isLoading: true, error: null });
    try {
      const profile =
        userId === GUEST_USER_ID ? await loadGuestProfile() : await fetchProfile(userId);
      set({ profile, isLoading: false });
      return profile;
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : "Unable to load profile.",
      });
      return null;
    }
  },
  saveProfile: async (userId, draft) => {
    set({ isLoading: true, error: null });
    try {
      const profile =
        userId === GUEST_USER_ID
          ? await (async () => {
              const existing = await loadGuestProfile();
              const now = new Date().toISOString();
              const nextProfile: Profile = {
                id: GUEST_USER_ID,
                wakeTime: draft.wakeTime,
                sleepTime: draft.sleepTime,
                mainGoal: draft.mainGoal,
                dailyAvailableHours: draft.dailyAvailableHours,
                tonePreference: draft.tonePreference,
                nightlyReviewTime: draft.nightlyReviewTime,
                strictnessLevel: draft.strictnessLevel,
                createdAt: existing?.createdAt ?? now,
                updatedAt: now,
              };
              await saveGuestProfile(nextProfile);
              return nextProfile;
            })()
          : await upsertProfile(userId, draft);
      set({ profile, isLoading: false });
      return profile;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to save profile.";
      set({ isLoading: false, error: message });
      throw new Error(message);
    }
  },
  resetOnboarding: async (userId) => {
    set({ isLoading: true, error: null });
    try {
      if (userId === GUEST_USER_ID) {
        await clearGuestProfile();
      } else {
        await deleteProfile(userId);
      }
      set({ profile: null, isLoading: false });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to reset onboarding.";
      set({ isLoading: false, error: message });
      throw new Error(message);
    }
  },
  clear: () => set({ profile: null, isLoading: false, error: null }),
}));
