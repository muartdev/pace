import { Pressable, StyleSheet, Text, View } from "react-native";

import { theme } from "@/lib/theme";

interface ChipOption<T extends string> {
  label: string;
  value: T;
}

interface ChipGroupProps<T extends string> {
  options: Array<ChipOption<T>>;
  value: T;
  onChange: (value: T) => void;
}

export function ChipGroup<T extends string>({
  options,
  value,
  onChange,
}: ChipGroupProps<T>) {
  return (
    <View style={styles.container}>
      {options.map((option) => {
        const active = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            style={[styles.chip, active && styles.chipActive]}
          >
            <Text style={[styles.label, active && styles.labelActive]}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing.sm,
  },
  chip: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.radius.pill,
    backgroundColor: "rgba(255,255,255,0.03)",
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  chipActive: {
    borderColor: theme.colors.borderStrong,
    backgroundColor: theme.colors.accentSoft,
  },
  label: {
    color: theme.colors.textMuted,
    fontSize: 14,
    fontWeight: "600",
  },
  labelActive: {
    color: theme.colors.accent,
  },
});
