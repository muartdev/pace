import { useEffect, useMemo, useState } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";

import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { ChipGroup } from "@/components/chip-group";
import { EmptyState } from "@/components/empty-state";
import { AppScreen } from "@/components/screen";
import { TextField } from "@/components/text-field";
import { MISS_REASON_OPTIONS } from "@/lib/constants";
import { theme, typography } from "@/lib/theme";
import { useAuthStore } from "@/stores/auth-store";
import { useProfileStore } from "@/stores/profile-store";
import { useTaskStore } from "@/stores/task-store";
import { MissedReasonInput } from "@/types/domain";
import { toISODate } from "@/utils/date";
import { rescheduleLocalNotifications } from "@/utils/notifications";
import { getTasksForDate } from "@/utils/planning";
import { buildNightReviewSummary } from "@/utils/review";

export default function NightReviewScreen() {
  const activeUserId = useAuthStore((state) => state.activeUserId);
  const profile = useProfileStore((state) => state.profile);
  const tasks = useTaskStore((state) => state.tasks);
  const completeNightReview = useTaskStore((state) => state.completeNightReview);
  const isLoading = useTaskStore((state) => state.isLoading);

  const reviewDate = toISODate(new Date());
  const todaysTasks = useMemo(() => getTasksForDate(tasks, reviewDate), [tasks, reviewDate]);
  const unfinishedTasks = todaysTasks.filter((task) => task.status !== "completed");
  const unfinishedKey = unfinishedTasks.map((task) => task.id).join("|");

  const [reasons, setReasons] = useState<Record<string, MissedReasonInput>>({});

  useEffect(() => {
    setReasons((current) =>
      unfinishedTasks.reduce<Record<string, MissedReasonInput>>((accumulator, task) => {
        accumulator[task.id] = current[task.id] ?? { reason: "other", note: "" };
        return accumulator;
      }, {}),
    );
  }, [unfinishedKey]);

  const summary = buildNightReviewSummary(todaysTasks, reasons);

  async function handleSubmit() {
    if (!activeUserId || !profile) {
      return;
    }

    try {
      const result = await completeNightReview(activeUserId, profile, reviewDate, reasons);
      await rescheduleLocalNotifications(profile, useTaskStore.getState().tasks);
      const splitCount = Object.keys(result.splitSuggestions).length;
      Alert.alert(
        "Night review saved",
        splitCount
          ? `${result.summaryText}\n\n${splitCount} task${splitCount > 1 ? "s" : ""} should probably be split tomorrow.`
          : result.summaryText,
      );
      router.replace("/(tabs)");
    } catch (error) {
      Alert.alert("Could not save review", error instanceof Error ? error.message : "Try again.");
    }
  }

  if (!todaysTasks.length) {
    return (
      <AppScreen>
        <EmptyState
          title="No planned tasks today"
          description="Night review works best after a planned day. Add tasks first, then come back tonight."
          actionLabel="Go to today"
          onAction={() => router.replace("/(tabs)")}
        />
      </AppScreen>
    );
  }

  return (
    <AppScreen>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>Night review</Text>
        <Text style={styles.title}>Close the day with clarity.</Text>
      </View>

      <Card>
        <Text style={styles.sectionTitle}>Summary</Text>
        <Text style={styles.completionRate}>{summary.completionRate}% complete</Text>
        <Text style={styles.summaryText}>{summary.summaryText}</Text>
      </Card>

      {unfinishedTasks.length ? (
        unfinishedTasks.map((task) => (
          <Card key={task.id}>
            <Text style={styles.taskTitle}>{task.title}</Text>
            <Text style={styles.helperText}>Why was this not completed?</Text>
            <ChipGroup
              options={MISS_REASON_OPTIONS}
              value={reasons[task.id]?.reason ?? "other"}
              onChange={(reason) =>
                setReasons((current) => ({
                  ...current,
                  [task.id]: {
                    ...current[task.id],
                    reason,
                  },
                }))
              }
            />
            {reasons[task.id]?.reason === "other" ? (
              <TextField
                label="Optional note"
                placeholder="What got in the way?"
                value={reasons[task.id]?.note ?? ""}
                onChangeText={(note) =>
                  setReasons((current) => ({
                    ...current,
                    [task.id]: {
                      ...current[task.id],
                      note,
                    },
                  }))
                }
              />
            ) : null}
          </Card>
        ))
      ) : (
        <Card>
          <Text style={styles.sectionTitle}>No unfinished tasks</Text>
          <Text style={styles.summaryText}>
            Clean day. Use the review to lock the win and keep tomorrow realistic.
          </Text>
        </Card>
      )}

      <Button label="Complete review" onPress={() => void handleSubmit()} loading={isLoading} fullWidth />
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
  sectionTitle: {
    ...typography.h3,
    color: theme.colors.text,
  },
  completionRate: {
    color: theme.colors.accent,
    fontSize: 34,
    fontWeight: "700",
  },
  summaryText: {
    color: theme.colors.textMuted,
    fontSize: 14,
    lineHeight: 20,
  },
  taskTitle: {
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: "700",
  },
  helperText: {
    color: theme.colors.textMuted,
    fontSize: 13,
  },
});
