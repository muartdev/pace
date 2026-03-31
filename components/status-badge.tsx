import { StyleSheet, Text, View } from "react-native";

import { STATUS_LABELS } from "@/lib/constants";
import { getStatusColor, theme } from "@/lib/theme";
import { TaskStatus } from "@/types/domain";

export function StatusBadge({ status }: { status: TaskStatus }) {
  const color = getStatusColor(status);
  return (
    <View style={[styles.badge, { borderColor: color, backgroundColor: `${color}20` }]}>
      <Text style={[styles.label, { color }]}>{STATUS_LABELS[status]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: "flex-start",
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 5,
  },
  label: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.3,
    textTransform: "uppercase",
  },
});
