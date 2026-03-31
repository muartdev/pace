import { ReactNode } from "react";
import { StyleProp, StyleSheet, View, ViewStyle } from "react-native";
import { BlurView } from "expo-blur";

import { theme } from "@/lib/theme";

interface CardProps {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  glass?: boolean;
  blurIntensity?: number;
}

export function Card({
  children,
  style,
  glass = false,
  blurIntensity = 36,
}: CardProps) {
  if (!glass) {
    return <View style={[styles.card, style]}>{children}</View>;
  }

  return (
    <View style={[styles.card, styles.glassCard, style]}>
      <BlurView
        experimentalBlurMethod="dimezisBlurView"
        intensity={blurIntensity}
        style={StyleSheet.absoluteFill}
        tint="systemUltraThinMaterialDark"
      />
      <View pointerEvents="none" style={styles.glassOverlay} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.lg,
    gap: theme.spacing.sm,
    shadowColor: "#000000",
    shadowOpacity: 0.1,
    shadowRadius: 16,
    shadowOffset: {
      width: 0,
      height: 8,
    },
    elevation: 4,
    overflow: "hidden",
  },
  glassCard: {
    backgroundColor: "rgba(20, 25, 32, 0.5)",
    borderColor: "rgba(255, 255, 255, 0.1)",
  },
  glassOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(16, 21, 27, 0.22)",
  },
});
