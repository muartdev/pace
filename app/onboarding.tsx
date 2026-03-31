import { useEffect, useMemo, useState } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";

import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { ChipGroup } from "@/components/chip-group";
import { AppScreen } from "@/components/screen";
import { SegmentedControl } from "@/components/segmented-control";
import { TextField } from "@/components/text-field";
import { MAIN_GOAL_OPTIONS, TONE_OPTIONS } from "@/lib/constants";
import { theme, typography } from "@/lib/theme";
import { useAuthStore } from "@/stores/auth-store";
import { useProfileStore } from "@/stores/profile-store";
import { useTaskStore } from "@/stores/task-store";
import { ProfileDraft } from "@/types/domain";
import { ensureTimeFormat } from "@/utils/date";
import { rescheduleLocalNotifications } from "@/utils/notifications";

export default function OnboardingScreen() {
  const activeUserId = useAuthStore((state) => state.activeUserId);
  const isGuest = useAuthStore((state) => state.isGuest);
  const profile = useProfileStore((state) => state.profile);
  const saveProfile = useProfileStore((state) => state.saveProfile);
  const profileLoading = useProfileStore((state) => state.isLoading);
  const tasks = useTaskStore((state) => state.tasks);

  const initialDraft = useMemo<ProfileDraft>(
    () => ({
      wakeTime: profile?.wakeTime ?? "07:00",
      sleepTime: profile?.sleepTime ?? "23:00",
      mainGoal: profile?.mainGoal ?? "work",
      dailyAvailableHours: profile?.dailyAvailableHours ?? 6,
      tonePreference: profile?.tonePreference ?? "balanced",
      nightlyReviewTime: profile?.nightlyReviewTime ?? "21:30",
      strictnessLevel: profile?.strictnessLevel ?? "balanced",
    }),
    [profile],
  );

  const [draft, setDraft] = useState<ProfileDraft>(initialDraft);

  useEffect(() => {
    if (!activeUserId) {
      router.replace("/sign-in");
    }
  }, [activeUserId]);

  async function handleSave() {
    if (!activeUserId) {
      return;
    }

    if (
      !ensureTimeFormat(draft.wakeTime) ||
      !ensureTimeFormat(draft.sleepTime) ||
      !ensureTimeFormat(draft.nightlyReviewTime)
    ) {
      Alert.alert("Time format", "Use HH:MM for wake, sleep, and review time.");
      return;
    }

    try {
      const saved = await saveProfile(activeUserId, draft);
      await rescheduleLocalNotifications(saved, tasks);
      router.replace("/(tabs)");
    } catch (error) {
      Alert.alert("Could not save", error instanceof Error ? error.message : "Try again.");
    }
  }

  return (
    <AppScreen>
      <View style={styles.hero}>
        <Text style={styles.eyebrow}>Set the baseline</Text>
        <Text style={styles.title}>Pace plans better when it knows your real day.</Text>
        <Text style={styles.subtitle}>
          Keep it honest. The app should fit your life, not an imaginary version of it.
        </Text>
      </View>

      {isGuest ? (
        <Card>
          <Text style={styles.sectionTitle}>Guest mode</Text>
          <Text style={styles.subtitle}>
            Your data will stay on this device until you decide to create an account.
          </Text>
        </Card>
      ) : null}

      <Card>
        <Text style={styles.sectionTitle}>Schedule</Text>
        <TextField
          label="Usual wake time"
          placeholder="07:00"
          value={draft.wakeTime}
          onChangeText={(wakeTime) => setDraft((current) => ({ ...current, wakeTime }))}
        />
        <TextField
          label="Usual sleep time"
          placeholder="23:00"
          value={draft.sleepTime}
          onChangeText={(sleepTime) => setDraft((current) => ({ ...current, sleepTime }))}
        />
        <TextField
          label="Night review time"
          placeholder="21:30"
          value={draft.nightlyReviewTime}
          onChangeText={(nightlyReviewTime) =>
            setDraft((current) => ({ ...current, nightlyReviewTime }))
          }
        />
        <TextField
          label="Realistic hours available today"
          placeholder="6"
          keyboardType="decimal-pad"
          value={String(draft.dailyAvailableHours)}
          onChangeText={(value) =>
            setDraft((current) => ({
              ...current,
              dailyAvailableHours: Number(value) || 1,
            }))
          }
        />
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>Focus</Text>
        <Text style={styles.fieldLabel}>Main goal</Text>
        <ChipGroup
          options={MAIN_GOAL_OPTIONS}
          value={draft.mainGoal}
          onChange={(mainGoal) => setDraft((current) => ({ ...current, mainGoal }))}
        />
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>Tone</Text>
        <Text style={styles.fieldLabel}>Notification tone</Text>
        <SegmentedControl
          options={TONE_OPTIONS}
          value={draft.tonePreference}
          onChange={(tonePreference) =>
            setDraft((current) => ({ ...current, tonePreference }))
          }
        />

        <Text style={styles.fieldLabel}>Strictness level</Text>
        <SegmentedControl
          options={TONE_OPTIONS}
          value={draft.strictnessLevel}
          onChange={(strictnessLevel) =>
            setDraft((current) => ({ ...current, strictnessLevel }))
          }
        />
      </Card>

      <Button
        label="Finish onboarding"
        onPress={() => void handleSave()}
        loading={profileLoading}
        fullWidth
      />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  hero: {
    paddingTop: theme.spacing.lg,
    gap: theme.spacing.sm,
  },
  eyebrow: {
    color: theme.colors.accent,
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },
  title: {
    ...typography.h1,
    color: theme.colors.text,
  },
  subtitle: {
    color: theme.colors.textMuted,
    fontSize: 15,
    lineHeight: 22,
  },
  sectionTitle: {
    ...typography.h3,
    color: theme.colors.text,
  },
  fieldLabel: {
    color: theme.colors.text,
    fontSize: 14,
    fontWeight: "600",
  },
});
