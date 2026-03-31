import Ionicons from "@expo/vector-icons/Ionicons";
import { useEffect, useState } from "react";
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
import { ProfileDraft, TonePreference } from "@/types/domain";
import { ensureTimeFormat, toISODate } from "@/utils/date";
import { demoProfile } from "@/utils/demo-data";
import { rescheduleLocalNotifications } from "@/utils/notifications";

function formatTone(value: TonePreference) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function OverviewItem({
  icon,
  label,
  value,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.overviewItem}>
      <View style={styles.overviewIcon}>
        <Ionicons color={theme.colors.accent} name={icon} size={15} />
      </View>
      <View style={styles.overviewCopy}>
        <Text style={styles.overviewLabel}>{label}</Text>
        <Text style={styles.overviewValue}>{value}</Text>
      </View>
    </View>
  );
}

export default function SettingsScreen() {
  const activeUserId = useAuthStore((state) => state.activeUserId);
  const isGuest = useAuthStore((state) => state.isGuest);
  const signOut = useAuthStore((state) => state.signOut);
  const profile = useProfileStore((state) => state.profile);
  const saveProfile = useProfileStore((state) => state.saveProfile);
  const resetOnboarding = useProfileStore((state) => state.resetOnboarding);
  const profileLoading = useProfileStore((state) => state.isLoading);
  const tasks = useTaskStore((state) => state.tasks);
  const seedDemoData = useTaskStore((state) => state.seedDemoData);

  const [draft, setDraft] = useState<ProfileDraft>(
    profile
      ? {
          wakeTime: profile.wakeTime,
          sleepTime: profile.sleepTime,
          mainGoal: profile.mainGoal,
          dailyAvailableHours: profile.dailyAvailableHours,
          tonePreference: profile.tonePreference,
          nightlyReviewTime: profile.nightlyReviewTime,
          strictnessLevel: profile.strictnessLevel,
        }
      : demoProfile,
  );

  useEffect(() => {
    if (profile) {
      setDraft({
        wakeTime: profile.wakeTime,
        sleepTime: profile.sleepTime,
        mainGoal: profile.mainGoal,
        dailyAvailableHours: profile.dailyAvailableHours,
        tonePreference: profile.tonePreference,
        nightlyReviewTime: profile.nightlyReviewTime,
        strictnessLevel: profile.strictnessLevel,
      });
    }
  }, [profile]);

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
      Alert.alert("Saved", "Settings updated.");
    } catch (error) {
      Alert.alert("Could not save", error instanceof Error ? error.message : "Try again.");
    }
  }

  async function handleResetOnboarding() {
    if (!activeUserId) {
      return;
    }

    Alert.alert(
      "Reset onboarding",
      "This removes your saved profile answers and sends you back through onboarding.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset",
          style: "destructive",
          onPress: () => {
            void resetOnboarding(activeUserId).then(() => router.replace("/onboarding"));
          },
        },
      ],
    );
  }

  async function handleSeedDemoData() {
    if (!activeUserId) {
      return;
    }

    try {
      await seedDemoData(activeUserId, toISODate(new Date()));
      await rescheduleLocalNotifications(
        profile ?? {
          id: activeUserId,
          ...draft,
          createdAt: "",
          updatedAt: "",
        },
        useTaskStore.getState().tasks,
      );
      Alert.alert("Demo tasks loaded", "A realistic sample day has been added.");
    } catch (error) {
      Alert.alert("Seed failed", error instanceof Error ? error.message : "Try again.");
    }
  }

  async function handleSignOut() {
    try {
      await signOut();
      router.replace("/sign-in");
    } catch (error) {
      Alert.alert("Could not sign out", error instanceof Error ? error.message : "Try again.");
    }
  }

  return (
    <AppScreen>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>Settings</Text>
        <Text style={styles.title}>Shape the system quietly.</Text>
        <Text style={styles.subtitle}>
          Keep the defaults realistic. Small changes here affect every plan, reminder, and nightly reset.
        </Text>
      </View>

      <Card blurIntensity={42} glass style={styles.overviewCard}>
        <View style={styles.overviewHeader}>
          <View style={styles.overviewTitleWrap}>
            <Text style={styles.overviewTitle}>Daily system</Text>
            <Text style={styles.overviewText}>
              {isGuest
                ? "Running locally on this device for now."
                : "Connected to your account and synced through Supabase."}
            </Text>
          </View>
          <View style={styles.modeBadge}>
            <Text style={styles.modeBadgeText}>{isGuest ? "Guest" : "Account"}</Text>
          </View>
        </View>

        <View style={styles.overviewGrid}>
          <OverviewItem icon="sunny-outline" label="Wake" value={draft.wakeTime} />
          <OverviewItem icon="moon-outline" label="Review" value={draft.nightlyReviewTime} />
          <OverviewItem
            icon="pulse-outline"
            label="Tone"
            value={formatTone(draft.tonePreference)}
          />
        </View>
      </Card>

      <Card>
        <Text style={styles.sectionEyebrow}>Rhythm</Text>
        <Text style={styles.sectionTitle}>When the day opens and closes.</Text>
        <Text style={styles.sectionText}>
          Pace uses this to keep hard work earlier and avoid unrealistic late planning.
        </Text>

        <View style={styles.fieldGrid}>
          <View style={styles.fieldCell}>
            <TextField
              label="Wake time"
              placeholder="07:00"
              value={draft.wakeTime}
              onChangeText={(wakeTime) => setDraft((current) => ({ ...current, wakeTime }))}
            />
          </View>
          <View style={styles.fieldCell}>
            <TextField
              label="Sleep time"
              placeholder="23:00"
              value={draft.sleepTime}
              onChangeText={(sleepTime) => setDraft((current) => ({ ...current, sleepTime }))}
            />
          </View>
          <View style={styles.fieldCell}>
            <TextField
              label="Night review time"
              placeholder="21:30"
              value={draft.nightlyReviewTime}
              onChangeText={(nightlyReviewTime) =>
                setDraft((current) => ({ ...current, nightlyReviewTime }))
              }
            />
          </View>
          <View style={styles.fieldCell}>
            <TextField
              label="Available hours"
              keyboardType="decimal-pad"
              placeholder="6"
              value={String(draft.dailyAvailableHours)}
              onChangeText={(value) =>
                setDraft((current) => ({
                  ...current,
                  dailyAvailableHours: Number(value) || 1,
                }))
              }
            />
          </View>
        </View>
      </Card>

      <Card>
        <Text style={styles.sectionEyebrow}>Planning style</Text>
        <Text style={styles.sectionTitle}>How Pace should push you.</Text>
        <Text style={styles.sectionText}>
          Keep this honest. Balanced settings usually work better than fantasy settings.
        </Text>

        <View style={styles.controlBlock}>
          <Text style={styles.fieldLabel}>Main goal</Text>
          <ChipGroup
            options={MAIN_GOAL_OPTIONS}
            value={draft.mainGoal}
            onChange={(mainGoal) => setDraft((current) => ({ ...current, mainGoal }))}
          />
        </View>

        <View style={styles.controlBlock}>
          <Text style={styles.fieldLabel}>Notification tone</Text>
          <SegmentedControl
            options={TONE_OPTIONS}
            value={draft.tonePreference}
            onChange={(tonePreference) =>
              setDraft((current) => ({ ...current, tonePreference }))
            }
          />
        </View>

        <View style={styles.controlBlock}>
          <Text style={styles.fieldLabel}>Strictness level</Text>
          <SegmentedControl
            options={TONE_OPTIONS}
            value={draft.strictnessLevel}
            onChange={(strictnessLevel) =>
              setDraft((current) => ({ ...current, strictnessLevel }))
            }
          />
        </View>
      </Card>

      <Card>
        <Text style={styles.sectionEyebrow}>Actions</Text>
        <Text style={styles.sectionTitle}>Save, test, or reset.</Text>
        <Text style={styles.sectionText}>
          Use demo data if you want to evaluate the planner quickly without building a day from scratch.
        </Text>

        <Button
          label="Save settings"
          loading={profileLoading}
          onPress={() => void handleSave()}
          fullWidth
        />

        <View style={styles.actionGrid}>
          <View style={styles.actionCell}>
            <Button
              label="Load demo day"
              onPress={() => void handleSeedDemoData()}
              variant="secondary"
              fullWidth
            />
          </View>
          <View style={styles.actionCell}>
            <Button
              label="Reset onboarding"
              onPress={() => void handleResetOnboarding()}
              variant="ghost"
              fullWidth
            />
          </View>
        </View>

        <Button
          label={isGuest ? "Exit guest mode" : "Sign out"}
          onPress={() => void handleSignOut()}
          variant="danger"
          fullWidth
        />
      </Card>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingTop: theme.spacing.md,
    gap: theme.spacing.xs,
  },
  eyebrow: {
    color: theme.colors.accent,
    fontSize: 13,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 1.1,
  },
  title: {
    ...typography.h1,
    color: theme.colors.text,
  },
  subtitle: {
    color: theme.colors.textMuted,
    fontSize: 15,
    lineHeight: 22,
    maxWidth: 560,
  },
  overviewCard: {
    gap: theme.spacing.lg,
  },
  overviewHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: theme.spacing.md,
  },
  overviewTitleWrap: {
    flex: 1,
    gap: theme.spacing.xs,
  },
  overviewTitle: {
    ...typography.h2,
    color: theme.colors.text,
  },
  overviewText: {
    color: theme.colors.textMuted,
    fontSize: 14,
    lineHeight: 20,
  },
  modeBadge: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 8,
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.12)",
    backgroundColor: "rgba(255, 255, 255, 0.05)",
  },
  modeBadgeText: {
    color: theme.colors.text,
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  overviewGrid: {
    gap: theme.spacing.sm,
  },
  overviewItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.md,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.08)",
    backgroundColor: "rgba(255, 255, 255, 0.04)",
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
  },
  overviewIcon: {
    width: 34,
    height: 34,
    borderRadius: theme.radius.pill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.colors.accentSoft,
  },
  overviewCopy: {
    gap: 2,
  },
  overviewLabel: {
    color: theme.colors.textSubtle,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
  overviewValue: {
    color: theme.colors.text,
    fontSize: 15,
    fontWeight: "600",
  },
  sectionEyebrow: {
    color: theme.colors.textSubtle,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.7,
    textTransform: "uppercase",
  },
  sectionTitle: {
    ...typography.h3,
    color: theme.colors.text,
  },
  sectionText: {
    color: theme.colors.textMuted,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: theme.spacing.sm,
  },
  fieldGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginHorizontal: -6,
    rowGap: theme.spacing.sm,
  },
  fieldCell: {
    width: "50%",
    paddingHorizontal: 6,
  },
  controlBlock: {
    gap: theme.spacing.sm,
    marginTop: theme.spacing.sm,
  },
  fieldLabel: {
    color: theme.colors.text,
    fontSize: 14,
    fontWeight: "600",
  },
  actionGrid: {
    flexDirection: "row",
    gap: theme.spacing.sm,
  },
  actionCell: {
    flex: 1,
  },
});
