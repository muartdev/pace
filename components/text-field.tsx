import { forwardRef } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from "react-native";

import { theme } from "@/lib/theme";

interface TextFieldProps extends TextInputProps {
  label: string;
  helperText?: string;
}

export const TextField = forwardRef<TextInput, TextFieldProps>(function TextField(
  { label, helperText, ...props },
  ref,
) {
  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        ref={ref}
        placeholderTextColor={theme.colors.textSubtle}
        style={[styles.input, props.multiline && styles.multiline]}
        {...props}
      />
      {helperText ? <Text style={styles.helper}>{helperText}</Text> : null}
    </View>
  );
});

const styles = StyleSheet.create({
  wrapper: {
    gap: theme.spacing.xs,
  },
  label: {
    color: theme.colors.text,
    fontSize: 14,
    fontWeight: "600",
  },
  input: {
    minHeight: 52,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.bgElevated,
    color: theme.colors.text,
    fontSize: 16,
  },
  multiline: {
    minHeight: 110,
    paddingTop: theme.spacing.md,
    textAlignVertical: "top",
  },
  helper: {
    color: theme.colors.textSubtle,
    fontSize: 12,
  },
});
