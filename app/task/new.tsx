import { Alert, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";

import { AppScreen } from "@/components/screen";
import { TaskForm } from "@/components/task-form";
import { theme, typography } from "@/lib/theme";
import { useAuthStore } from "@/stores/auth-store";
import { useProfileStore } from "@/stores/profile-store";
import { useTaskStore } from "@/stores/task-store";
import { TaskDraft } from "@/types/domain";
import { toISODate } from "@/utils/date";
import { rescheduleLocalNotifications } from "@/utils/notifications";

const defaultTaskDraft: TaskDraft = {
  title: "",
  notes: "",
  plannedDate: toISODate(new Date()),
  plannedTime: null,
  estimatedDurationMinutes: 45,
  priority: "medium",
  category: "work",
  repeatType: "none",
  isFrogTask: false,
  status: "pending",
};

export default function NewTaskScreen() {
  const activeUserId = useAuthStore((state) => state.activeUserId);
  const profile = useProfileStore((state) => state.profile);
  const createTask = useTaskStore((state) => state.createTask);
  const isLoading = useTaskStore((state) => state.isLoading);

  async function handleSubmit(draft: TaskDraft) {
    if (!activeUserId) {
      router.replace("/sign-in");
      return;
    }

    try {
      await createTask(activeUserId, draft);
      if (profile) {
        await rescheduleLocalNotifications(profile, useTaskStore.getState().tasks);
      }
      router.back();
    } catch (error) {
      Alert.alert("Could not save task", error instanceof Error ? error.message : "Try again.");
    }
  }

  return (
    <AppScreen>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>New task</Text>
        <Text style={styles.title}>Make it specific enough to start.</Text>
      </View>
      <TaskForm initialValue={defaultTaskDraft} submitLabel="Create task" isSubmitting={isLoading} onSubmit={handleSubmit} />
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
