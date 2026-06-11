import { Alert, StyleSheet, Text, View } from 'react-native';
import { ChildScreenHeader } from '../components/ChildScreenHeader';
import { ScreenShell } from '../components/ScreenShell';
import { PrimaryButton } from '../components/PrimaryButton';
import { useKidScope } from '../context/KidScopeContext';
import { useRedeemRewardMutation, useRewards, useWatchHistory } from '../hooks/useKidScopeQueries';
import { computeBadges } from '../lib/badges';
import { colors, radius, spacing, typography } from '../theme';

export function RewardsScreen() {
  const { child, setChild } = useKidScope();
  const { data: rewards = [] } = useRewards(child?.id);
  const { data: watchHistory = [] } = useWatchHistory(child?.id);
  const redeemReward = useRedeemRewardMutation(child?.id);
  const points = child?.points ?? 0;
  const activeReward = rewards.find((r) => !r.redeemed);
  const progress = activeReward
    ? Math.min(100, Math.round((points / activeReward.pointsRequired) * 100))
    : 0;
  const badges = computeBadges(watchHistory, child?.completedQuizIds ?? []);
  const earnedBadges = badges.filter((b) => b.earned);

  const handleRedeem = async () => {
    if (!activeReward || !child || points < activeReward.pointsRequired) return;
    try {
      const newPoints = await redeemReward.mutateAsync({
        rewardId: activeReward.id,
        pointsRequired: activeReward.pointsRequired,
      });
      setChild({ ...child, points: newPoints });
      Alert.alert('Reward claimed! 🎁', `${activeReward.title} is yours!`);
    } catch {
      Alert.alert('Error', 'Could not claim reward. Try again.');
    }
  };

  return (
    <ScreenShell safeAreaTop={false}>
      <ChildScreenHeader title="Rewards" />
      <Text style={styles.celebrate}>You're doing amazing! 🎉</Text>
      <Text style={styles.sub}>Keep watching and quizzing to earn rewards.</Text>

      <View style={styles.pointsCard}>
        <Text style={styles.star}>⭐</Text>
        <Text style={styles.points}>{points}</Text>
        <Text style={styles.pointsLabel}>Total Points</Text>
      </View>

      {activeReward ? (
        <View style={styles.rewardProgress}>
          <View style={styles.rewardHeader}>
            <View>
              <Text style={styles.rewardTitle}>{activeReward.title}</Text>
              <Text style={styles.rewardSub}>Your next reward</Text>
            </View>
            <Text style={styles.rewardPts}>
              {points}/{activeReward.pointsRequired}
            </Text>
          </View>
          <View style={styles.barTrack}>
            <View style={[styles.barFill, { width: `${progress}%` }]} />
          </View>
          <PrimaryButton
            label={points >= activeReward.pointsRequired ? 'Claim Reward' : 'Keep Going!'}
            onPress={handleRedeem}
            loading={redeemReward.isPending}
            disabled={points < activeReward.pointsRequired}
            style={styles.claim}
          />
        </View>
      ) : (
        <Text style={styles.empty}>Ask your parent to create a reward in Settings.</Text>
      )}

      <Text style={styles.section}>
        Badges Earned {earnedBadges.length > 0 ? `(${earnedBadges.length})` : ''}
      </Text>
      {earnedBadges.length === 0 ? (
        <Text style={styles.badgeHint}>
          Watch videos and complete quizzes to unlock badges!
        </Text>
      ) : (
        <View style={styles.badges}>
          {earnedBadges.map((badge) => (
            <View key={badge.id} style={styles.badge}>
              <View style={styles.badgeCircle}>
                <Text style={styles.badgeEmoji}>{badge.emoji}</Text>
              </View>
              <Text style={styles.badgeName}>{badge.label}</Text>
            </View>
          ))}
        </View>
      )}

      {badges.some((b) => !b.earned) ? (
        <>
          <Text style={[styles.section, styles.lockedSection]}>Locked Badges</Text>
          <View style={styles.badges}>
            {badges
              .filter((b) => !b.earned)
              .slice(0, 3)
              .map((badge) => (
                <View key={badge.id} style={[styles.badge, styles.badgeLocked]}>
                  <View style={styles.badgeCircleLocked}>
                    <Text style={styles.badgeEmojiLocked}>🔒</Text>
                  </View>
                  <Text style={styles.badgeNameLocked}>{badge.label}</Text>
                </View>
              ))}
          </View>
        </>
      ) : null}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  celebrate: { ...typography.title, textAlign: 'center', marginTop: spacing.md },
  sub: { ...typography.body, color: colors.textMuted, textAlign: 'center', marginBottom: spacing.lg },
  pointsCard: {
    alignItems: 'center',
    backgroundColor: colors.primaryLight,
    borderRadius: radius.xl,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.borderLight,
    marginBottom: spacing.lg,
  },
  star: { fontSize: 48 },
  points: { fontSize: 48, fontWeight: '800', color: colors.primaryDark },
  pointsLabel: { ...typography.caption, color: colors.textMuted },
  rewardProgress: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  rewardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  rewardTitle: { ...typography.subheading },
  rewardSub: { ...typography.caption, color: colors.textMuted },
  rewardPts: { ...typography.subheading, color: colors.primaryDark },
  barTrack: {
    height: 16,
    backgroundColor: colors.chipInactive,
    borderRadius: 8,
    overflow: 'hidden',
  },
  barFill: { height: '100%', backgroundColor: colors.primary },
  claim: { marginTop: spacing.md },
  empty: { ...typography.body, color: colors.textMuted, textAlign: 'center', marginBottom: spacing.lg },
  section: { ...typography.subheading, marginBottom: 12 },
  lockedSection: { marginTop: spacing.lg },
  badgeHint: { ...typography.caption, color: colors.textMuted, marginBottom: spacing.md },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  badge: { width: '30%', alignItems: 'center', marginBottom: 8 },
  badgeLocked: { opacity: 0.7 },
  badgeCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.successBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  badgeCircleLocked: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.chipInactive,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  badgeEmoji: { fontSize: 28 },
  badgeEmojiLocked: { fontSize: 22 },
  badgeName: { ...typography.small, textAlign: 'center', fontWeight: '600' },
  badgeNameLocked: { ...typography.small, textAlign: 'center', color: colors.textMuted },
});
