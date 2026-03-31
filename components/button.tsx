import { ReactNode } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextStyle,
  ViewStyle,
} from "react-native";

import { theme } from "@/lib/theme";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  loading?: boolean;
  icon?: ReactNode;
  fullWidth?: boolean;
  compact?: boolean;
}

export function Button({
  label,
  onPress,
  variant = "primary",
  loading = false,
  icon,
  fullWidth = false,
  compact = false,
}: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        variantStyles[variant],
        compact && styles.compact,
        fullWidth && styles.fullWidth,
        pressed && styles.pressed,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={variant === "primary" ? "#0D1116" : theme.colors.text} />
      ) : (
        <>
          {icon}
          <Text style={[styles.label, labelStyles[variant]]}>{label}</Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 44,
    borderRadius: theme.radius.md,
    paddingHorizontal: theme.spacing.lg,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: theme.spacing.sm,
    borderWidth: 1,
  },
  compact: {
    minHeight: 32,
    paddingHorizontal: theme.spacing.md,
  },
  fullWidth: {
    width: "100%",
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.99 }],
  },
  label: {
    fontSize: 14,
    fontWeight: "700",
    letterSpacing: 0.1,
  },
});

const variantStyles: Record<ButtonVariant, ViewStyle> = {
  primary: {
    backgroundColor: theme.colors.accent,
    borderColor: "rgba(255,255,255,0.04)",
  },
  secondary: {
    backgroundColor: theme.colors.cardAlt,
    borderColor: theme.colors.border,
  },
  ghost: {
    backgroundColor: "transparent",
    borderColor: theme.colors.border,
  },
  danger: {
    backgroundColor: "rgba(227, 131, 115, 0.16)",
    borderColor: "rgba(227, 131, 115, 0.24)",
  },
};

const labelStyles: Record<ButtonVariant, TextStyle> = {
  primary: {
    color: "#0D1116",
  },
  secondary: {
    color: theme.colors.text,
  },
  ghost: {
    color: theme.colors.textMuted,
  },
  danger: {
    color: theme.colors.danger,
  },
};
