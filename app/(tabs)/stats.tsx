import { StyleSheet, Text, View } from "react-native";

import { AppScreen } from "@/components/screen";
import { StatTile } from "@/components/stat-tile";
import { Card } from "@/components/card";
import { EmptyState } from "@/components/empty-state";
import { theme, typography } from "@/lib/theme";
import { useTaskStore } from "@/stores/task-store";
import { formatShortDate, toISODate } from "@/utils/date";
import { buildStatsSnapshot } from "@/utils/stats";

export default function StatsScreen() {
  const tasks = useTaskStore((state) => state.tasks);
  const reviews = useTaskStore((state) => state.dailyReviews);
  const reasons = useTaskStore((state) => state.missedReasons);

  const snapshot = buildStatsSnapshot({
    tasks,
    reviews,
    reasons,
    today: toISODate(new Date()),
  });

  if (!tasks.length && !reviews.length) {
    return (
      <AppScreen>
        <View style={styles.header}>
          <Text style={styles.eyebrow}>Stats</Text>
          <Text style={styles.title}>Progress appears after a few real days.</Text>
        </View>
        <EmptyState
          title="No stats yet"
          description="Use Pace for a couple of days and your patterns will start to show up here."
        />
      </AppScreen>
    );
  }

  return (
    <AppScreen>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>Stats</Text>
        <Text style={styles.title}>See the pattern, not just the streak.</Text>
      </View>

      <View style={styles.grid}>
        <StatTile label="Today" value={`${snapshot.todayCompletionRate}%`} />
        <StatTile label="Last 7 days" value={`${snapshot.last7DaysCompletionRate}%`} />
        <StatTile label="Streak" value={`${snapshot.streakCount} days`} />
        <StatTile label="Completed" value={`${snapshot.totalCompletedTasks}`} />
      </View>

      <View style={styles.grid}>
        <StatTile
          label="Best window"
          value={snapshot.mostProductiveTimeBlock}
          caption="Highest completion block"
        />
        <StatTile
          label="Most common miss reason"
          value={snapshot.mostCommonMissReason}
          caption="Useful for tomorrow’s plan"
        />
      </View>

      <Card>
        <Text style={styles.sectionTitle}>Recent nightly reviews</Text>
        {reviews.slice(0, 7).map((review) => (
          <View key={review.id} style={styles.reviewRow}>
            <View style={styles.reviewCopy}>
              <Text style={styles.reviewDate}>{formatShortDate(review.reviewDate)}</Text>
              <Text style={styles.reviewSummary} numberOfLines={2}>
                {review.summaryText}
              </Text>
            </View>
            <Text style={styles.reviewRate}>{review.completionRate}%</Text>
          </View>
        ))}
      </Card>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingTop: theme.spacing.md,
    gap: theme.spacing.xs,
  },
  eyebrow: {
    color: theme.colors.accent,
    fontSize: 13,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 1.1,
  },
  title: {
    ...typography.h1,
    color: theme.colors.text,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing.md,
  },
  sectionTitle: {
    ...typography.h3,
    color: theme.colors.text,
  },
  reviewRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  reviewCopy: {
    flex: 1,
    gap: 4,
  },
  reviewDate: {
    color: theme.colors.text,
    fontSize: 14,
    fontWeight: "700",
  },
  reviewSummary: {
    color: theme.colors.textMuted,
    fontSize: 13,
    lineHeight: 18,
  },
  reviewRate: {
    color: theme.colors.accent,
    fontSize: 18,
    fontWeight: "700",
  },
});
