import { StyleSheet, Text, View } from "react-native";

import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { StatusBadge } from "@/components/status-badge";
import { getPriorityColor, theme, typography } from "@/lib/theme";
import { Task } from "@/types/domain";
import { formatTimeLabel } from "@/utils/date";

interface TaskCardProps {
  task: Task;
  onStart: () => void;
  onComplete: () => void;
  onSkip: () => void;
  onPostpone: () => void;
  onEdit: () => void;
}

export function TaskCard({
  task,
  onStart,
  onComplete,
  onSkip,
  onPostpone,
  onEdit,
}: TaskCardProps) {
  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <View style={styles.headerCopy}>
          <Text style={styles.title}>{task.title}</Text>
        </View>
        <StatusBadge status={task.status} />
      </View>

      <View style={styles.metaRow}>
        <View style={styles.metaPill}>
          <Text style={styles.metaLabel}>{formatTimeLabel(task.plannedTime)}</Text>
        </View>
        <View style={styles.metaPill}>
          <Text style={styles.metaLabel}>{task.estimatedDurationMinutes} min</Text>
        </View>
        <View style={[styles.metaPill, { borderColor: `${getPriorityColor(task.priority)}55` }]}>
          <Text style={[styles.metaLabel, { color: getPriorityColor(task.priority) }]}>
            {task.priority}
          </Text>
        </View>
      </View>

      {task.notes ? <Text style={styles.notes}>{task.notes}</Text> : null}
      {task.isFrogTask ? <Text style={styles.frog}>Frog task</Text> : null}

      <View style={[styles.actions, styles.actionsPrimary]}>
        <Button label="Start" onPress={onStart} variant="secondary" compact />
        <Button label="Complete" onPress={onComplete} variant="primary" compact />
      </View>
      <View style={styles.actions}>
        <Button label="Skip" onPress={onSkip} variant="ghost" compact />
        <Button label="Postpone" onPress={onPostpone} variant="ghost" compact />
        <Button label="Edit" onPress={onEdit} variant="secondary" compact />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: theme.spacing.md,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: theme.spacing.md,
  },
  headerCopy: {
    flex: 1,
  },
  title: {
    ...typography.h3,
    color: theme.colors.text,
  },
  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing.sm,
  },
  metaPill: {
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: "rgba(255,255,255,0.02)",
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 7,
  },
  metaLabel: {
    color: theme.colors.textMuted,
    fontSize: 12,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  notes: {
    color: theme.colors.textMuted,
    fontSize: 14,
    lineHeight: 20,
  },
  frog: {
    color: theme.colors.accent,
    fontSize: 13,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  actions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing.sm,
  },
  actionsPrimary: {
    marginTop: theme.spacing.xs,
  },
});
