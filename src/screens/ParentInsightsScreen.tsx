import { StyleSheet, Text, View } from 'react-native';
import { LegendList } from '@legendapp/list/react-native';
import { ScreenShell } from '../components/ScreenShell';
import { useKidScope } from '../context/KidScopeContext';
import { useCategoryAnalytics } from '../hooks/useKidScopeQueries';
import { colors, radius, spacing, typography } from '../theme';
import { CategoryAnalytics } from '../types';

export function ParentInsightsScreen() {
  const { child } = useKidScope();
  const categoryAnalytics = useCategoryAnalytics(child?.id);

  return (
    <ScreenShell scroll={false} padded={false}>
      <View style={styles.header}>
        <Text style={styles.title}>Insights</Text>
        <Text style={styles.subtitle}>
          What {child?.name ?? 'your child'} has been watching
        </Text>
      </View>

      {categoryAnalytics.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>
            Watch data will appear here after your child watches videos.
          </Text>
        </View>
      ) : (
        <LegendList
          data={categoryAnalytics}
          keyExtractor={(item) => item.category}
          recycleItems
          estimatedItemSize={90}
          contentContainerStyle={styles.list}
          renderItem={({ item }: { item: CategoryAnalytics }) => (
            <View style={styles.row}>
              <View style={styles.rowHeader}>
                <Text style={styles.category}>{item.category}</Text>
                <Text style={styles.percent}>{item.percentage}%</Text>
              </View>
              <View style={styles.barTrack}>
                <View style={[styles.barFill, { width: `${item.percentage}%` }]} />
              </View>
              <Text style={styles.minutes}>{item.watchMinutes} min watched</Text>
            </View>
          )}
        />
      )}

      <View style={styles.tip}>
        <Text style={styles.tipTitle}>💡 Tip</Text>
        <Text style={styles.tipBody}>
          If one category dominates, boost other topics in Settings to balance the feed.
        </Text>
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.md },
  title: { ...typography.title, color: colors.text },
  subtitle: { ...typography.body, color: colors.textMuted, marginBottom: spacing.lg },
  list: { paddingHorizontal: spacing.lg },
  row: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  rowHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  category: { ...typography.body, fontWeight: '700' },
  percent: { ...typography.body, fontWeight: '700', color: colors.primary },
  barTrack: {
    height: 10,
    backgroundColor: colors.chipInactive,
    borderRadius: 5,
    overflow: 'hidden',
  },
  barFill: { height: '100%', backgroundColor: colors.primary },
  minutes: { ...typography.small, color: colors.textMuted, marginTop: 6 },
  empty: {
    marginHorizontal: spacing.lg,
    padding: spacing.xl,
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
  },
  emptyText: { ...typography.body, color: colors.textMuted, textAlign: 'center' },
  tip: {
    margin: spacing.lg,
    backgroundColor: colors.primaryLight,
    padding: spacing.md,
    borderRadius: radius.lg,
  },
  tipTitle: { ...typography.subheading, marginBottom: 8 },
  tipBody: { ...typography.caption, color: colors.textMuted, lineHeight: 20 },
});
