import { useState } from "react";
import { Alert, StyleSheet, Switch, Text, View } from "react-native";

import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { ChipGroup } from "@/components/chip-group";
import { SegmentedControl } from "@/components/segmented-control";
import { TextField } from "@/components/text-field";
import {
  CATEGORY_OPTIONS,
  PRIORITY_OPTIONS,
  REPEAT_OPTIONS,
} from "@/lib/constants";
import { theme, typography } from "@/lib/theme";
import { TaskDraft } from "@/types/domain";
import { ensureDateFormat, ensureTimeFormat } from "@/utils/date";

interface TaskFormProps {
  initialValue: TaskDraft;
  submitLabel: string;
  isSubmitting?: boolean;
  onSubmit: (draft: TaskDraft) => Promise<void> | void;
}

export function TaskForm({
  initialValue,
  submitLabel,
  isSubmitting = false,
  onSubmit,
}: TaskFormProps) {
  const [draft, setDraft] = useState<TaskDraft>(initialValue);
  async function handleSubmit() {
    if (!draft.title.trim()) {
      Alert.alert("Task title required", "Give this task a short, clear name.");
      return;
    }

    if (draft.plannedDate && !ensureDateFormat(draft.plannedDate)) {
      Alert.alert("Use YYYY-MM-DD", "Planned date should look like 2026-03-30.");
      return;
    }

    if (draft.plannedTime && !ensureTimeFormat(draft.plannedTime)) {
      Alert.alert("Use HH:MM", "Planned time should look like 09:30.");
      return;
    }

    await onSubmit(draft);
  }

  return (
    <View style={styles.container}>
      <Card>
        <Text style={styles.sectionTitle}>Core</Text>
        <TextField
          label="Title"
          placeholder="Write unit test plan"
          value={draft.title}
          onChangeText={(title) => setDraft((current) => ({ ...current, title }))}
        />
        <TextField
          label="Notes"
          placeholder="Optional detail"
          multiline
          value={draft.notes}
          onChangeText={(notes) => setDraft((current) => ({ ...current, notes }))}
        />
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>Schedule</Text>
        <TextField
          label="Planned date"
          placeholder="2026-03-30"
          helperText="Leave blank to keep it in backlog."
          value={draft.plannedDate ?? ""}
          onChangeText={(plannedDate) =>
            setDraft((current) => ({
              ...current,
              plannedDate: plannedDate.trim() ? plannedDate : null,
            }))
          }
        />
        <TextField
          label="Planned time"
          placeholder="09:30"
          helperText="Leave blank and use Plan my day if you want Pace to place it."
          value={draft.plannedTime ?? ""}
          onChangeText={(plannedTime) =>
            setDraft((current) => ({
              ...current,
              plannedTime: plannedTime.trim() ? plannedTime : null,
            }))
          }
        />
        <TextField
          label="Duration (minutes)"
          placeholder="45"
          keyboardType="number-pad"
          value={String(draft.estimatedDurationMinutes)}
          onChangeText={(estimatedDurationMinutes) =>
            setDraft((current) => ({
              ...current,
              estimatedDurationMinutes: Number(estimatedDurationMinutes) || 30,
            }))
          }
        />
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>Priority</Text>
        <SegmentedControl
          options={PRIORITY_OPTIONS}
          value={draft.priority}
          onChange={(priority) => setDraft((current) => ({ ...current, priority }))}
        />

        <Text style={styles.fieldLabel}>Category</Text>
        <ChipGroup
          options={CATEGORY_OPTIONS}
          value={draft.category}
          onChange={(category) => setDraft((current) => ({ ...current, category }))}
        />

        <Text style={styles.fieldLabel}>Repeat</Text>
        <SegmentedControl
          options={REPEAT_OPTIONS}
          value={draft.repeatType}
          onChange={(repeatType) => setDraft((current) => ({ ...current, repeatType }))}
        />
      </Card>

      <Card style={styles.switchRow}>
        <View style={styles.switchCopy}>
          <Text style={styles.sectionTitle}>Frog task</Text>
          <Text style={styles.helperText}>
            Mark the hardest or highest-value task so the planner brings it forward.
          </Text>
        </View>
        <Switch
          value={draft.isFrogTask}
          onValueChange={(isFrogTask) => setDraft((current) => ({ ...current, isFrogTask }))}
          trackColor={{ false: theme.colors.borderStrong, true: theme.colors.accent }}
          thumbColor={draft.isFrogTask ? "#111111" : theme.colors.textMuted}
        />
      </Card>

      <Button
        label={submitLabel}
        onPress={() => void handleSubmit()}
        loading={isSubmitting}
        fullWidth
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: theme.spacing.md,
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
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: theme.spacing.md,
  },
  switchCopy: {
    flex: 1,
    gap: theme.spacing.xs,
  },
  helperText: {
    color: theme.colors.textMuted,
    fontSize: 13,
    lineHeight: 18,
  },
});
