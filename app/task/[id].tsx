import { useMemo } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";

import { EmptyState } from "@/components/empty-state";
import { AppScreen } from "@/components/screen";
import { TaskForm } from "@/components/task-form";
import { theme, typography } from "@/lib/theme";
import { useProfileStore } from "@/stores/profile-store";
import { useTaskStore } from "@/stores/task-store";
import { TaskDraft } from "@/types/domain";
import { rescheduleLocalNotifications } from "@/utils/notifications";

export default function EditTaskScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const tasks = useTaskStore((state) => state.tasks);
  const updateTask = useTaskStore((state) => state.updateTask);
  const isLoading = useTaskStore((state) => state.isLoading);
  const profile = useProfileStore((state) => state.profile);

  const task = tasks.find((entry) => entry.id === id);

  const initialValue = useMemo<TaskDraft | null>(() => {
    if (!task) {
      return null;
    }

    return {
      title: task.title,
      notes: task.notes ?? "",
      plannedDate: task.plannedDate,
      plannedTime: task.plannedTime,
      estimatedDurationMinutes: task.estimatedDurationMinutes,
      priority: task.priority,
      category: task.category,
      repeatType: task.repeatType,
      isFrogTask: task.isFrogTask,
      status: task.status,
    };
  }, [task]);

  async function handleSubmit(draft: TaskDraft) {
    if (!task) {
      return;
    }

    try {
      await updateTask(task.id, draft);
      if (profile) {
        await rescheduleLocalNotifications(profile, useTaskStore.getState().tasks);
      }
      router.back();
    } catch (error) {
      Alert.alert("Could not update task", error instanceof Error ? error.message : "Try again.");
    }
  }

  if (!task || !initialValue) {
    return (
      <AppScreen>
        <EmptyState
          title="Task not found"
          description="This task may have been moved or deleted."
          actionLabel="Go back"
          onAction={() => router.back()}
        />
      </AppScreen>
    );
  }

  return (
    <AppScreen>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>Edit task</Text>
        <Text style={styles.title}>Tighten the plan before the day tightens it for you.</Text>
      </View>
      <TaskForm initialValue={initialValue} submitLabel="Save changes" isSubmitting={isLoading} onSubmit={handleSubmit} />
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
});
