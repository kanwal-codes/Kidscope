import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { CompositeNavigationProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { ScreenShell } from '../components/ScreenShell';
import { PrimaryButton } from '../components/PrimaryButton';
import { useKidScope } from '../context/KidScopeContext';
import { useWatchHistory } from '../hooks/useKidScopeQueries';
import { AVATARS } from '../data/seedVideos';
import { getTodayWatchMinutes } from '../lib/watchProgress';
import { colors, radius, shadows, spacing, typography } from '../theme';
import { ParentTabParamList, RootStackParamList } from '../types';

type Nav = CompositeNavigationProp<
  BottomTabNavigationProp<ParentTabParamList, 'ParentHome'>,
  NativeStackNavigationProp<RootStackParamList>
>;

export function ParentHomeScreen() {
  const navigation = useNavigation<Nav>();
  const { parent, child } = useKidScope();
  const { data: watchHistory = [] } = useWatchHistory(child?.id);
  const avatar = AVATARS.find((a) => a.id === child?.avatarId);
  const todayMinutes = getTodayWatchMinutes(watchHistory);
  const limit = child?.screenTimeLimitMinutes ?? 60;
  const quizzesWon = child?.completedQuizIds?.length ?? 0;

  return (
    <ScreenShell>
      <Text style={styles.greeting}>Hi, {parent?.displayName ?? 'Parent'}! 👋</Text>
      <Text style={styles.subGreeting}>
        Manage {child?.name ?? 'your child'}'s learning journey from here.
      </Text>

      <View style={[styles.childCard, shadows.card]}>
        <Text style={styles.childEmoji}>{avatar?.emoji ?? '🦁'}</Text>
        <View style={styles.childMeta}>
          <Text style={styles.childName}>{child?.name ?? 'Child'}</Text>
          <Text style={styles.childDetail}>
            {child?.age ?? 8} yrs · {child?.grade ?? 'Grade 3'}
          </Text>
        </View>
        <View style={styles.pointsPill}>
          <Ionicons name="star" size={12} color={colors.success} />
          <Text style={styles.pointsText}>{child?.points ?? 0}</Text>
        </View>
      </View>

      <View style={styles.statsRow}>
        <View style={[styles.statCard, styles.statTime]}>
          <Ionicons name="time-outline" size={22} color={colors.primaryDark} />
          <Text style={styles.statValue}>{todayMinutes}m</Text>
          <Text style={styles.statLabel}>Today / {limit}m</Text>
        </View>
        <View style={[styles.statCard, styles.statQuiz]}>
          <Ionicons name="school-outline" size={22} color={colors.peachText} />
          <Text style={[styles.statValue, styles.statQuizValue]}>{quizzesWon}</Text>
          <Text style={[styles.statLabel, styles.statQuizLabel]}>Quizzes won</Text>
        </View>
      </View>

      <PrimaryButton
        label="Enter Child Mode"
        icon="play-circle"
        onPress={() => navigation.navigate('PinGate', { targetMode: 'child' })}
        style={styles.cta}
      />

      <Text style={styles.section}>Quick Links</Text>
      <View style={styles.links}>
        {[
          {
            icon: 'grid-outline' as const,
            label: 'Full Dashboard',
            tab: 'ParentDashboard' as const,
          },
          {
            icon: 'bar-chart-outline' as const,
            label: 'Insights',
            tab: 'ParentInsights' as const,
          },
          {
            icon: 'settings-outline' as const,
            label: 'Settings',
            tab: 'ParentSettings' as const,
          },
        ].map((link) => (
          <Pressable
            key={link.tab}
            style={styles.linkCard}
            onPress={() => navigation.navigate(link.tab)}
          >
            <View style={styles.linkIcon}>
              <Ionicons name={link.icon} size={20} color={colors.primary} />
            </View>
            <Text style={styles.linkLabel}>{link.label}</Text>
            <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
          </Pressable>
        ))}
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  greeting: { ...typography.title, color: colors.text, marginTop: spacing.md },
  subGreeting: { ...typography.body, color: colors.textMuted, marginBottom: spacing.lg },
  childCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primaryLight,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: 12,
  },
  childEmoji: { fontSize: 40 },
  childMeta: { flex: 1 },
  childName: { ...typography.subheading, color: colors.text },
  childDetail: { ...typography.caption, color: colors.textMuted, marginTop: 2 },
  pointsPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.successBg,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.full,
  },
  pointsText: { ...typography.small, fontWeight: '700', color: colors.success },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: spacing.lg },
  statCard: {
    flex: 1,
    borderRadius: radius.md,
    padding: spacing.md,
    alignItems: 'flex-start',
    gap: 4,
  },
  statTime: { backgroundColor: colors.primaryMuted },
  statQuiz: { backgroundColor: colors.peach },
  statValue: { fontSize: 22, fontWeight: '700', color: colors.primaryDark },
  statQuizValue: { color: colors.peachText },
  statLabel: { ...typography.small, color: colors.textMuted },
  statQuizLabel: { color: colors.peachText },
  cta: { marginBottom: spacing.lg },
  section: { ...typography.subheading, marginBottom: 12 },
  links: { gap: 8 },
  linkCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.borderLight,
    gap: 12,
  },
  linkIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  linkLabel: { ...typography.body, fontWeight: '600', flex: 1 },
});
