import { Session } from "@supabase/supabase-js";
import { create } from "zustand";

import {
  AppAccessMode,
  GUEST_USER_ID,
  getGuestModeEnabled,
  setGuestModeEnabled,
} from "@/lib/local-storage";
import { hasSupabaseEnv, supabase } from "@/lib/supabase/client";
import { useProfileStore } from "@/stores/profile-store";
import { useTaskStore } from "@/stores/task-store";

interface AuthState {
  mode: AppAccessMode;
  session: Session | null;
  activeUserId: string | null;
  isGuest: boolean;
  isReady: boolean;
  isLoading: boolean;
  error: string | null;
  initialize: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  continueAsGuest: () => Promise<void>;
  signOut: () => Promise<void>;
  clearError: () => void;
}

let hasAttachedAuthListener = false;

async function loadUserData(userId: string) {
  await Promise.all([
    useProfileStore.getState().fetchProfile(userId),
    useTaskStore.getState().hydrateUserData(userId),
  ]);
}

function clearUserData() {
  useProfileStore.getState().clear();
  useTaskStore.getState().clear();
}

export const useAuthStore = create<AuthState>((set, get) => ({
  mode: "signed_out",
  session: null,
  activeUserId: null,
  isGuest: false,
  isReady: false,
  isLoading: false,
  error: null,
  initialize: async () => {
    if (get().isReady) {
      return;
    }

    set({ isLoading: true, error: null });
    const [{ data, error }, guestModeEnabled] = await Promise.all([
      supabase.auth.getSession(),
      getGuestModeEnabled(),
    ]);

    const session = data.session;

    if (error) {
      set({
        isLoading: false,
        isReady: true,
        error: error.message,
        mode: "signed_out",
        activeUserId: null,
        isGuest: false,
      });
      return;
    }

    if (session?.user.id) {
      await setGuestModeEnabled(false);
      set({
        session,
        mode: "authenticated",
        activeUserId: session.user.id,
        isGuest: false,
        isLoading: false,
        isReady: true,
      });
      await loadUserData(session.user.id);
    } else if (guestModeEnabled) {
      set({
        session: null,
        mode: "guest",
        activeUserId: GUEST_USER_ID,
        isGuest: true,
        isLoading: false,
        isReady: true,
      });
      await loadUserData(GUEST_USER_ID);
    } else {
      set({
        session: null,
        mode: "signed_out",
        activeUserId: null,
        isGuest: false,
        isLoading: false,
        isReady: true,
      });
    }

    if (!hasAttachedAuthListener) {
      supabase.auth.onAuthStateChange(async (_event, nextSession) => {
        if (nextSession?.user.id) {
          void setGuestModeEnabled(false);
          set({
            session: nextSession,
            mode: "authenticated",
            activeUserId: nextSession.user.id,
            isGuest: false,
            isReady: true,
          });
          void loadUserData(nextSession.user.id);
        } else {
          const guestStillEnabled = await getGuestModeEnabled();
          if (guestStillEnabled) {
            set({
              session: null,
              mode: "guest",
              activeUserId: GUEST_USER_ID,
              isGuest: true,
              isReady: true,
            });
            void loadUserData(GUEST_USER_ID);
            return;
          }

          set({
            session: null,
            mode: "signed_out",
            activeUserId: null,
            isGuest: false,
            isReady: true,
          });
          clearUserData();
        }
      });
      hasAttachedAuthListener = true;
    }
  },
  signIn: async (email, password) => {
    if (!hasSupabaseEnv) {
      throw new Error("Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY first.");
    }

    set({ isLoading: true, error: null });
    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      set({ isLoading: false, error: error.message });
      throw new Error(error.message);
    }

    await setGuestModeEnabled(false);
    set({ isLoading: false });
  },
  signUp: async (email, password) => {
    if (!hasSupabaseEnv) {
      throw new Error("Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY first.");
    }

    set({ isLoading: true, error: null });
    const { error } = await supabase.auth.signUp({ email, password });

    if (error) {
      set({ isLoading: false, error: error.message });
      throw new Error(error.message);
    }

    set({ isLoading: false });
  },
  continueAsGuest: async () => {
    set({ isLoading: true, error: null });
    await setGuestModeEnabled(true);
    set({
      session: null,
      mode: "guest",
      activeUserId: GUEST_USER_ID,
      isGuest: true,
      isLoading: false,
      isReady: true,
    });
    await loadUserData(GUEST_USER_ID);
  },
  signOut: async () => {
    if (get().mode === "guest") {
      await setGuestModeEnabled(false);
      clearUserData();
      set({
        session: null,
        mode: "signed_out",
        activeUserId: null,
        isGuest: false,
        isLoading: false,
      });
      return;
    }

    set({ isLoading: true, error: null });
    const { error } = await supabase.auth.signOut();

    if (error) {
      set({ isLoading: false, error: error.message });
      throw new Error(error.message);
    }

    await setGuestModeEnabled(false);
    clearUserData();
    set({
      session: null,
      mode: "signed_out",
      activeUserId: null,
      isGuest: false,
      isLoading: false,
    });
  },
  clearError: () => set({ error: null }),
}));
