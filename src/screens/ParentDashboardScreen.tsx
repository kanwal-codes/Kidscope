import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { CompositeNavigationProp } from '@react-navigation/native';
import { LegendList } from '@legendapp/list/react-native';
import { Ionicons } from '@expo/vector-icons';
import { ScreenShell } from '../components/ScreenShell';
import { useKidScope } from '../context/KidScopeContext';
import {
  useCategoryAnalytics,
  useWatchHistory,
} from '../hooks/useKidScopeQueries';
import { colors, radius, shadows, spacing, typography } from '../theme';
import { ParentTabParamList, RootStackParamList, WatchHistoryEntry } from '../types';

type Nav = CompositeNavigationProp<
  BottomTabNavigationProp<ParentTabParamList, 'ParentDashboard'>,
  NativeStackNavigationProp<RootStackParamList>
>;

type DashboardRow =
  | { type: 'summary' }
  | { type: 'quick' }
  | { type: 'activity-header' }
  | { type: 'activity'; entry: WatchHistoryEntry }
  | { type: 'empty-activity' }
  | { type: 'insight' };

function buildDashboardRows(
  watchHistory: WatchHistoryEntry[],
  hasInsight: boolean,
): DashboardRow[] {
  const rows: DashboardRow[] = [{ type: 'summary' }, { type: 'quick' }, { type: 'activity-header' }];
  if (watchHistory.length === 0) {
    rows.push({ type: 'empty-activity' });
  } else {
    watchHistory.slice(0, 5).forEach((entry) => rows.push({ type: 'activity', entry }));
  }
  if (hasInsight) rows.push({ type: 'insight' });
  return rows;
}

export function ParentDashboardScreen() {
  const navigation = useNavigation<Nav>();
  const { parent, child } = useKidScope();
  const { data: watchHistory = [] } = useWatchHistory(child?.id);
  const categoryAnalytics = useCategoryAnalytics(child?.id);

  const screenMinutes = Math.round(
    watchHistory.reduce((sum, h) => sum + h.watchTimeSeconds, 0) / 60,
  );
  const limit = child?.screenTimeLimitMinutes ?? 60;
  const topCategory = categoryAnalytics[0];
  const rows = buildDashboardRows(watchHistory, Boolean(topCategory));

  return (
    <ScreenShell scroll={false} padded={false}>
      <LegendList
        data={rows}
        keyExtractor={(item, index) => `${item.type}-${index}`}
        recycleItems
        estimatedItemSize={100}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          switch (item.type) {
            case 'summary':
              return (
                <View style={styles.padded}>
                  <Text style={styles.greeting}>Hi, {parent?.displayName ?? 'Parent'}! 👋</Text>
                  <Text style={styles.subGreeting}>
                    Here's how {child?.name ?? 'your child'} is doing today.
                  </Text>
                  <View style={[styles.bentoTop, shadows.card]}>
                    <Text style={styles.cardLabel}>TODAY'S SUMMARY</Text>
                    <View style={styles.screenRow}>
                      <View>
                        <Text style={styles.screenLabel}>Screen Time</Text>
                        <Text style={styles.bigNumber}>{screenMinutes}m</Text>
                        <Text style={styles.unit}>/ {limit}m</Text>
                      </View>
                      <View style={styles.ring}>
                        <Text style={styles.ringText}>
                          {Math.min(100, Math.round((screenMinutes / limit) * 100))}%
                        </Text>
                      </View>
                    </View>
                  </View>
                  <View style={styles.bentoRow}>
                    <View style={[styles.statCard, styles.statPoints]}>
                      <Text style={[styles.statNumber, styles.statPointsText]}>{child?.points ?? 0}</Text>
                      <Text style={[styles.statLabel, styles.statPointsText]}>Points Earned</Text>
                    </View>
                    <View style={[styles.statCard, styles.statQuizzes]}>
                      <Text style={[styles.statNumber, styles.statQuizzesText]}>
                        {child?.completedQuizIds?.length ?? 0}
                      </Text>
                      <Text style={[styles.statLabel, styles.statQuizzesText]}>Quizzes Won</Text>
                    </View>
                  </View>
                </View>
              );
            case 'quick':
              return (
                <View style={styles.padded}>
                  <Text style={styles.section}>Quick Controls</Text>
                  <View style={styles.quickRow}>
                    {[
                      {
                        icon: 'play-circle' as const,
                        label: 'Child Mode',
                        action: () => navigation.navigate('PinGate', { targetMode: 'child' }),
                      },
                      {
                        icon: 'time' as const,
                        label: 'Screen Time',
                        action: () => navigation.navigate('ParentSettings'),
                      },
                      {
                        icon: 'trending-up' as const,
                        label: 'Boost',
                        action: () => navigation.navigate('ParentSettings'),
                      },
                      {
                        icon: 'gift' as const,
                        label: 'Rewards',
                        action: () => navigation.navigate('ParentSettings'),
                      },
                    ].map((ctrl) => (
                      <Pressable key={ctrl.label} style={styles.quickBtn} onPress={ctrl.action}>
                        <View style={styles.quickIcon}>
                          <Ionicons name={ctrl.icon} size={20} color={colors.primary} />
                        </View>
                        <Text style={styles.quickLabel}>{ctrl.label}</Text>
                      </Pressable>
                    ))}
                  </View>
                </View>
              );
            case 'activity-header':
              return (
                <View style={[styles.sectionRow, styles.padded]}>
                  <Text style={styles.section}>Recent Activity</Text>
                  <Pressable onPress={() => navigation.navigate('ParentInsights')}>
                    <Text style={styles.seeAll}>See all</Text>
                  </Pressable>
                </View>
              );
            case 'activity':
              return (
                <View style={[styles.activity, styles.padded]}>
                  <View style={styles.thumb}>
                    <Ionicons name="play" size={18} color="#fff" />
                  </View>
                  <View style={styles.activityMeta}>
                    <Text style={styles.activityTitle}>{item.entry.videoTitle}</Text>
                    <Text style={styles.activitySub}>Watched · {item.entry.category}</Text>
                  </View>
                  <Text style={styles.activityTag}>{item.entry.category}</Text>
                </View>
              );
            case 'empty-activity':
              return (
                <Text style={[styles.empty, styles.padded]}>
                  No watch activity yet. Switch to child mode to start.
                </Text>
              );
            case 'insight':
              return topCategory ? (
                <View style={[styles.insight, styles.padded]}>
                  <Text style={styles.insightBadge}>Parent Insight</Text>
                  <Text style={styles.insightTitle}>
                    {child?.name}'s curiosity is peaking in {topCategory.category}!
                  </Text>
                  <Text style={styles.insightBody}>
                    {topCategory.percentage}% of watch time is {topCategory.category.toLowerCase()}.
                  </Text>
                </View>
              ) : null;
            default: {
              const _exhaustive: never = item;
              return _exhaustive;
            }
          }
        }}
      />
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  list: { paddingBottom: spacing.xxl },
  padded: { paddingHorizontal: spacing.lg },
  greeting: { ...typography.title, color: colors.text, marginTop: spacing.md },
  subGreeting: { ...typography.body, color: colors.textMuted, marginBottom: spacing.lg },
  bentoTop: {
    backgroundColor: colors.primaryLight,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: 12,
  },
  cardLabel: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.textMuted,
    letterSpacing: 0.7,
    textTransform: 'uppercase',
    marginBottom: 12,
  },
  screenRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  screenLabel: { ...typography.small, color: colors.textTertiary },
  bigNumber: { fontSize: 28, fontWeight: '700', color: colors.primaryDark },
  unit: { ...typography.small, color: colors.successDark },
  ring: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 6,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringText: { fontWeight: '700', color: colors.primaryDark },
  bentoRow: { flexDirection: 'row', gap: 12, marginBottom: spacing.lg },
  statCard: { flex: 1, borderRadius: radius.md, padding: spacing.md },
  statPoints: { backgroundColor: colors.successBg },
  statQuizzes: { backgroundColor: colors.peach },
  statNumber: { fontSize: 20, fontWeight: '600' },
  statLabel: { ...typography.small, marginTop: 4 },
  statPointsText: { color: colors.success },
  statQuizzesText: { color: colors.peachText },
  section: { ...typography.subheading, color: colors.text, marginBottom: 12 },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  seeAll: { color: colors.primaryDark, fontWeight: '600' },
  quickRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.lg },
  quickBtn: { alignItems: 'center', width: 78 },
  quickIcon: {
    width: 56,
    height: 56,
    borderRadius: radius.lg,
    backgroundColor: colors.quickActionBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  quickLabel: { ...typography.small, fontWeight: '600', textAlign: 'center' },
  activity: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primaryMuted,
    borderRadius: radius.md,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  thumb: {
    width: 64,
    height: 48,
    borderRadius: 8,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activityMeta: { flex: 1, marginLeft: 12 },
  activityTitle: { ...typography.caption, fontWeight: '700' },
  activitySub: { ...typography.small, color: colors.textMuted },
  activityTag: { ...typography.caption, color: colors.successDark, fontWeight: '600' },
  empty: { ...typography.caption, color: colors.textMuted, marginBottom: spacing.lg },
  insight: {
    backgroundColor: colors.insight,
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginTop: spacing.md,
    marginBottom: spacing.lg,
  },
  insightBadge: {
    ...typography.small,
    color: colors.textOnPrimary,
    backgroundColor: colors.insightBadge,
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  insightTitle: { ...typography.subheading, color: colors.textOnPrimary, marginTop: 12 },
  insightBody: { ...typography.body, color: colors.textOnPrimary, opacity: 0.9, marginTop: 8 },
});
