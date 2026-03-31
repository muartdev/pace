import { useEffect, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router } from "expo-router";

import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { AppScreen } from "@/components/screen";
import { SegmentedControl } from "@/components/segmented-control";
import { TextField } from "@/components/text-field";
import { hasSupabaseEnv } from "@/lib/supabase/client";
import { theme, typography } from "@/lib/theme";
import { useAuthStore } from "@/stores/auth-store";

type AuthMode = "sign_in" | "sign_up";

const authOptions = [
  { label: "Sign in", value: "sign_in" as const },
  { label: "Create account", value: "sign_up" as const },
];

export default function SignInScreen() {
  const activeUserId = useAuthStore((state) => state.activeUserId);
  const authLoading = useAuthStore((state) => state.isLoading);
  const signIn = useAuthStore((state) => state.signIn);
  const signUp = useAuthStore((state) => state.signUp);
  const continueAsGuest = useAuthStore((state) => state.continueAsGuest);
  const authError = useAuthStore((state) => state.error);
  const clearError = useAuthStore((state) => state.clearError);

  const [mode, setMode] = useState<AuthMode>("sign_in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    if (activeUserId) {
      router.replace("/");
    }
  }, [activeUserId]);

  async function handleSubmit() {
    try {
      clearError();
      if (mode === "sign_in") {
        await signIn(email.trim(), password);
      } else {
        await signUp(email.trim(), password);
        Alert.alert(
          "Account created",
          "If email confirmation is enabled in Supabase, check your inbox before signing in.",
        );
      }
      router.replace("/");
    } catch (error) {
      Alert.alert("Auth failed", error instanceof Error ? error.message : "Please try again.");
    }
  }

  async function handleGuestContinue() {
    try {
      clearError();
      await continueAsGuest();
      router.replace("/");
    } catch (error) {
      Alert.alert(
        "Guest mode failed",
        error instanceof Error ? error.message : "Please try again.",
      );
    }
  }

  return (
    <AppScreen>
      <KeyboardAvoidingView
        behavior={Platform.select({ ios: "padding", default: undefined })}
      >
        <View style={styles.hero}>
          <Text style={styles.eyebrow}>Pace</Text>
          <Text style={styles.title}>Build a day you can actually finish.</Text>
          <Text style={styles.subtitle}>
            A minimal discipline app for realistic planning, useful reminders, and a nightly reset.
          </Text>
        </View>

        {!hasSupabaseEnv ? (
          <Card style={styles.noticeCard}>
            <Text style={styles.noticeTitle}>Supabase env required</Text>
            <Text style={styles.noticeText}>
              Add `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` in `.env.local`
              before signing in.
            </Text>
          </Card>
        ) : null}

        <Card>
          <Text style={styles.sectionTitle}>Account</Text>
          <SegmentedControl options={authOptions} value={mode} onChange={setMode} />
          <TextField
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            label="Email"
            placeholder="you@example.com"
            value={email}
            onChangeText={setEmail}
          />
          <TextField
            autoCapitalize="none"
            autoComplete="password"
            label="Password"
            placeholder="Minimum 6 characters"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />
          {authError ? <Text style={styles.error}>{authError}</Text> : null}
          <Button
            label={mode === "sign_in" ? "Continue" : "Create account"}
            onPress={() => void handleSubmit()}
            loading={authLoading}
            fullWidth
          />
        </Card>

        <Card style={styles.guestCard}>
          <Text style={styles.sectionTitle}>No account yet?</Text>
          <Text style={styles.guestText}>
            Continue as a guest and keep using Pace on this device. You can create an account later.
          </Text>
          <Button
            label="Continue as guest"
            onPress={() => void handleGuestContinue()}
            variant="secondary"
            fullWidth
          />
        </Card>
      </KeyboardAvoidingView>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  hero: {
    paddingTop: theme.spacing.lg,
    gap: theme.spacing.sm,
  },
  eyebrow: {
    color: theme.colors.accent,
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 1.4,
    textTransform: "uppercase",
  },
  title: {
    ...typography.h1,
    color: theme.colors.text,
  },
  subtitle: {
    color: theme.colors.textMuted,
    fontSize: 16,
    lineHeight: 24,
  },
  noticeCard: {
    borderColor: theme.colors.warning,
  },
  noticeTitle: {
    color: theme.colors.text,
    fontSize: 15,
    fontWeight: "700",
  },
  noticeText: {
    color: theme.colors.textMuted,
    fontSize: 14,
    lineHeight: 20,
  },
  sectionTitle: {
    ...typography.h3,
    color: theme.colors.text,
  },
  error: {
    color: theme.colors.danger,
    fontSize: 13,
    fontWeight: "600",
  },
  guestCard: {
    marginTop: theme.spacing.md,
  },
  guestText: {
    color: theme.colors.textMuted,
    fontSize: 14,
    lineHeight: 20,
  },
});
