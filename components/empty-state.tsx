import { StyleSheet, Text, View } from "react-native";

import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { theme, typography } from "@/lib/theme";

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <Card style={styles.card}>
      <View style={styles.copy}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.description}>{description}</Text>
      </View>
      {actionLabel && onAction ? (
        <Button label={actionLabel} onPress={onAction} variant="secondary" />
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: "flex-start",
    gap: theme.spacing.lg,
  },
  copy: {
    gap: theme.spacing.xs,
  },
  title: {
    ...typography.h3,
    color: theme.colors.text,
  },
  description: {
    color: theme.colors.textMuted,
    fontSize: 14,
    lineHeight: 22,
  },
});
