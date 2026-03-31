import { ActivityIndicator, StyleSheet, View } from "react-native";
import { Redirect } from "expo-router";

import { theme } from "@/lib/theme";
import { useAuthStore } from "@/stores/auth-store";
import { useProfileStore } from "@/stores/profile-store";

export default function IndexScreen() {
  const activeUserId = useAuthStore((state) => state.activeUserId);
  const isReady = useAuthStore((state) => state.isReady);
  const profile = useProfileStore((state) => state.profile);
  const profileLoading = useProfileStore((state) => state.isLoading);

  if (!isReady || (activeUserId && profileLoading)) {
    return (
      <View style={styles.loadingState}>
        <ActivityIndicator color={theme.colors.accent} size="large" />
      </View>
    );
  }

  if (!activeUserId) {
    return <Redirect href="/sign-in" />;
  }

  if (!profile) {
    return <Redirect href="/onboarding" />;
  }

  return <Redirect href="/(tabs)" />;
}

const styles = StyleSheet.create({
  loadingState: {
    flex: 1,
    backgroundColor: theme.colors.bg,
    alignItems: "center",
    justifyContent: "center",
  },
});
