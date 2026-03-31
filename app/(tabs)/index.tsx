import { useMemo } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";

import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { EmptyState } from "@/components/empty-state";
import { AppScreen } from "@/components/screen";
import { TaskCard } from "@/components/task-card";
import { theme, typography } from "@/lib/theme";
import { useAuthStore } from "@/stores/auth-store";
import { useProfileStore } from "@/stores/profile-store";
import { useTaskStore } from "@/stores/task-store";
import { formatDisplayDate, getGreetingByTime, toISODate } from "@/utils/date";
import { rescheduleLocalNotifications } from "@/utils/notifications";
import { getTasksForDate } from "@/utils/planning";
import { calculateCompletionRate } from "@/utils/review";

export default function TodayScreen() {
  const activeUserId = useAuthStore((state) => state.activeUserId);
  const isGuest = useAuthStore((state) => state.isGuest);
  const profile = useProfileStore((state) => state.profile);
  const tasks = useTaskStore((state) => state.tasks);
  const isLoading = useTaskStore((state) => state.isLoading);
  const error = useTaskStore((state) => state.error);
  const setTaskStatus = useTaskStore((state) => state.setTaskStatus);
  const postponeTask = useTaskStore((state) => state.postponeTask);
  const generateDailyPlan = useTaskStore((state) => state.generateDailyPlan);

  const today = toISODate(new Date());
  const greeting = getGreetingByTime();
  const todayTasks = useMemo(() => getTasksForDate(tasks, today), [tasks, today]);
  const backlogCount = tasks.filter(
    (task) => !task.plannedDate && task.status !== "completed",
  ).length;
  const focusScore = calculateCompletionRate(todayTasks);
  const plannedMinutes = todayTasks.reduce(
    (sum, task) => sum + task.estimatedDurationMinutes,
    0,
  );

  async function syncNotifications() {
    if (!profile) {
      return;
    }

    await rescheduleLocalNotifications(profile, useTaskStore.getState().tasks);
  }

  async function handleStatus(taskId: string, status: "in_progress" | "completed" | "skipped") {
    if (!activeUserId) {
      return;
    }

    try {
      await setTaskStatus(activeUserId, taskId, status);
      await syncNotifications();
    } catch (submitError) {
      Alert.alert(
        "Update failed",
        submitError instanceof Error ? submitError.message : "Try again.",
      );
    }
  }

  async function handlePostpone(taskId: string) {
    if (!activeUserId) {
      return;
    }

    try {
      await postponeTask(activeUserId, taskId);
      await syncNotifications();
    } catch (submitError) {
      Alert.alert(
        "Postpone failed",
        submitError instanceof Error ? submitError.message : "Try again.",
      );
    }
  }

  async function handlePlanDay() {
    if (!activeUserId || !profile) {
      return;
    }

    try {
      await generateDailyPlan(activeUserId, profile, today);
      await syncNotifications();
      const nextTasks = getTasksForDate(useTaskStore.getState().tasks, today);
      const carriedBacklog = useTaskStore
        .getState()
        .tasks.filter((task) => !task.plannedDate && task.status !== "completed").length;
      Alert.alert(
        "Plan refreshed",
        `Pace scheduled ${nextTasks.length} tasks and left ${carriedBacklog} in backlog so the day stays realistic.`,
      );
    } catch (submitError) {
      Alert.alert(
        "Planning failed",
        submitError instanceof Error ? submitError.message : "Try again.",
      );
    }
  }

  return (
    <AppScreen isLoading={isLoading}>
      <View style={styles.header}>
        <View style={styles.headerCopy}>
          <Text style={styles.eyebrow}>Good {greeting.toLowerCase()}</Text>
          <Text style={styles.title}>Plan the day. Keep the promise.</Text>
          <Text style={styles.date}>{formatDisplayDate(today)}</Text>
          {isGuest ? <Text style={styles.guestHint}>Guest mode • saved on this device</Text> : null}
        </View>
      </View>

      <Card blurIntensity={34} glass style={styles.summaryCard}>
        <View style={styles.summaryTop}>
          <View style={styles.summaryHero}>
            <Text style={styles.summaryLabel}>Focus score</Text>
            <Text style={styles.summaryValue}>{focusScore}%</Text>
          </View>
          <View style={styles.summaryMiniGrid}>
            <View style={styles.summaryMiniCard}>
              <Text style={styles.summaryLabel}>Load</Text>
              <Text style={styles.summaryMiniValue}>{plannedMinutes} min</Text>
            </View>
            <View style={styles.summaryMiniCard}>
              <Text style={styles.summaryLabel}>Backlog</Text>
              <Text style={styles.summaryMiniValue}>{backlogCount}</Text>
            </View>
          </View>
        </View>
        <Text style={styles.summaryText}>
          {todayTasks.length
            ? `${todayTasks.filter((task) => task.status === "completed").length} of ${todayTasks.length} tasks are complete.`
            : "No tasks are scheduled yet. Use the planner to create a realistic day."}
        </Text>
      </Card>

      <Button label="Plan my day" onPress={() => void handlePlanDay()} fullWidth />

      <View style={styles.quickActions}>
        <View style={styles.quickActionItem}>
          <Button
            label="Add task"
            onPress={() => router.push("/task/new")}
            variant="secondary"
            fullWidth
          />
        </View>
        <View style={styles.quickActionItem}>
          <Button
            label="Night review"
            onPress={() => router.push("/night-review")}
            variant="ghost"
            fullWidth
          />
        </View>
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {todayTasks.length ? (
        todayTasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onStart={() => void handleStatus(task.id, "in_progress")}
            onComplete={() => void handleStatus(task.id, "completed")}
            onSkip={() => void handleStatus(task.id, "skipped")}
            onPostpone={() => void handlePostpone(task.id)}
            onEdit={() => router.push(`/task/${task.id}`)}
          />
        ))
      ) : (
        <EmptyState
          title="Nothing committed yet"
          description="Add a few tasks or let Pace pull a realistic set from your backlog."
          actionLabel="Add task"
          onAction={() => router.push("/task/new")}
        />
      )}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingTop: theme.spacing.md,
  },
  headerCopy: {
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
  date: {
    color: theme.colors.textMuted,
    fontSize: 15,
  },
  guestHint: {
    color: theme.colors.textSubtle,
    fontSize: 13,
    fontWeight: "600",
  },
  summaryCard: {
    backgroundColor: theme.colors.cardAlt,
  },
  summaryTop: {
    flexDirection: "row",
    gap: theme.spacing.md,
  },
  summaryHero: {
    flex: 1,
    justifyContent: "space-between",
  },
  summaryMiniGrid: {
    width: 118,
    gap: theme.spacing.sm,
  },
  summaryMiniCard: {
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: "rgba(255,255,255,0.03)",
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    gap: 2,
  },
  summaryLabel: {
    color: theme.colors.textSubtle,
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  summaryValue: {
    color: theme.colors.text,
    fontSize: 38,
    fontWeight: "700",
    letterSpacing: -1.2,
  },
  summaryMiniValue: {
    color: theme.colors.text,
    fontSize: 15,
    fontWeight: "700",
  },
  summaryText: {
    color: theme.colors.textMuted,
    fontSize: 14,
    lineHeight: 20,
  },
  quickActions: {
    flexDirection: "row",
    gap: theme.spacing.sm,
  },
  quickActionItem: {
    flex: 1,
  },
  error: {
    color: theme.colors.danger,
    fontSize: 13,
    fontWeight: "600",
  },
});
