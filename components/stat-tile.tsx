import { StyleSheet, Text, View } from "react-native";

import { Card } from "@/components/card";
import { theme, typography } from "@/lib/theme";

interface StatTileProps {
  label: string;
  value: string;
  caption?: string;
}

export function StatTile({ label, value, caption }: StatTileProps) {
  return (
    <Card style={styles.tile}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
      {caption ? <Text style={styles.caption}>{caption}</Text> : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    minWidth: 150,
  },
  label: {
    color: theme.colors.textMuted,
    fontSize: 12,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.7,
  },
  value: {
    ...typography.h2,
    color: theme.colors.text,
  },
  caption: {
    color: theme.colors.textSubtle,
    fontSize: 12,
  },
});
