import { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { ScreenShell } from '../components/ScreenShell';
import { PinSetupCard } from '../components/PinSetupCard';
import { RewardCreateCard } from '../components/RewardCreateCard';
import { useKidScope } from '../context/KidScopeContext';
import {
  useBoostTopicsMutation,
  useCreateRewardMutation,
  useUpdateChildMutation,
} from '../hooks/useKidScopeQueries';
import { INTEREST_OPTIONS } from '../data/seedVideos';
import { colors, radius, spacing, typography } from '../theme';
import { ContentCategory, RootStackParamList } from '../types';
import { PrimaryButton } from '../components/PrimaryButton';
import { AVATARS } from '../data/seedVideos';

const SCREEN_TIME_OPTIONS = [15, 30, 45, 60, 90, 120];

export function ParentSettingsScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { parent, child, children, setChild, selectChild, signOut } = useKidScope();
  const childAvatar = AVATARS.find((a) => a.id === child?.avatarId);
  const [screenLimit, setScreenLimit] = useState(child?.screenTimeLimitMinutes ?? 60);
  const [boosted, setBoosted] = useState<ContentCategory[]>(child?.boostedTopics ?? []);
  const boostTopics = useBoostTopicsMutation(child?.id);
  const updateChild = useUpdateChildMutation(child?.id);
  const createReward = useCreateRewardMutation(child?.id, parent?.id);

  useEffect(() => {
    if (child) {
      setScreenLimit(child.screenTimeLimitMinutes);
      setBoosted(child.boostedTopics);
    }
  }, [child]);

  const toggleBoost = async (topic: ContentCategory) => {
    if (!child) return;
    const next = boosted.includes(topic)
      ? boosted.filter((t) => t !== topic)
      : [...boosted, topic];
    setBoosted(next);
    await boostTopics.mutateAsync(next);
    setChild({ ...child, boostedTopics: next });
  };

  const saveScreenTime = async (minutes: number) => {
    if (!child) return;
    setScreenLimit(minutes);
    await updateChild.mutateAsync({ screenTimeLimitMinutes: minutes });
    setChild({ ...child, screenTimeLimitMinutes: minutes });
  };

  const addReward = async (title: string, pointsRequired: number) => {
    if (!parent || !child) return;
    await createReward.mutateAsync({ title, pointsRequired });
  };

  return (
    <ScreenShell>
      <Text style={styles.title}>Parent Settings</Text>

      <Text style={styles.section}>Your Profile</Text>
      <Pressable
        style={styles.accountCard}
        onPress={() => navigation.navigate('EditParentProfile')}
      >
        <View style={styles.accountMeta}>
          <Text style={styles.accountName}>{parent?.displayName ?? 'Parent'}</Text>
          <Text style={styles.accountEmail}>{parent?.email}</Text>
        </View>
        <View style={styles.editRow}>
          <Text style={styles.editLink}>Edit</Text>
          <Ionicons name="chevron-forward" size={18} color={colors.primaryDark} />
        </View>
      </Pressable>

      <Text style={styles.section}>Child Profile</Text>
      {child ? (
        <Pressable
          style={styles.accountCard}
          onPress={() => navigation.navigate('EditChildProfile')}
        >
          <Text style={styles.childEmoji}>{childAvatar?.emoji ?? '🦁'}</Text>
          <View style={styles.accountMeta}>
            <Text style={styles.accountName}>{child.name}</Text>
            <Text style={styles.accountEmail}>
              {child.age} yrs · {child.grade} · {child.interests.length} interests
            </Text>
          </View>
          <View style={styles.editRow}>
            <Text style={styles.editLink}>Edit</Text>
            <Ionicons name="chevron-forward" size={18} color={colors.primaryDark} />
          </View>
        </Pressable>
      ) : (
        <Text style={styles.hint}>No child profile yet.</Text>
      )}

      {children.length > 1 ? (
        <>
          <Text style={styles.section}>Active Child</Text>
          <View style={styles.childRow}>
            {children.map((c) => (
              <Pressable
                key={c.id}
                onPress={() => selectChild(c)}
                style={[styles.childChip, child?.id === c.id && styles.childChipActive]}
              >
                <Text
                  style={[
                    styles.childChipText,
                    child?.id === c.id && styles.childChipTextActive,
                  ]}
                >
                  {c.name}
                </Text>
              </Pressable>
            ))}
          </View>
        </>
      ) : null}

      <Text style={styles.section}>Parent PIN</Text>
      <PinSetupCard />

      <Text style={styles.section}>Daily Screen Time</Text>
      <View style={styles.card}>
        <View style={styles.limitRow}>
          <Text style={styles.limitLabel}>Limit</Text>
          <Text style={styles.limitValue}>{screenLimit} min</Text>
        </View>
        <View style={styles.chipRow}>
          {SCREEN_TIME_OPTIONS.map((m) => (
            <Pressable
              key={m}
              onPress={() => saveScreenTime(m)}
              style={[styles.chip, screenLimit === m && styles.chipActive]}
            >
              <Text style={[styles.chipText, screenLimit === m && styles.chipTextActive]}>
                {m}m
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <Text style={styles.section}>Boost Topics</Text>
      <Text style={styles.hint}>Select topics to appear more often in your child's feed.</Text>
      <View style={styles.boostList}>
        {INTEREST_OPTIONS.map((topic) => (
          <Pressable
            key={topic}
            onPress={() => toggleBoost(topic)}
            style={[styles.boostItem, boosted.includes(topic) && styles.boostActive]}
          >
            <Text style={styles.boostText}>{topic}</Text>
            <Text style={styles.check}>{boosted.includes(topic) ? '✓' : ''}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.section}>Create Reward</Text>
      <RewardCreateCard onCreate={addReward} loading={createReward.isPending} />

      <Text style={styles.section}>Session</Text>
      <View style={styles.card}>
        <PrimaryButton
          label="Sign Out"
          variant="secondary"
          onPress={() => {
            Alert.alert('Sign out?', 'You will return to the welcome screen.', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Sign Out', style: 'destructive', onPress: () => signOut() },
            ]);
          }}
        />
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  title: { ...typography.title, color: colors.text, marginTop: spacing.md, marginBottom: spacing.lg },
  section: { ...typography.subheading, marginTop: spacing.md, marginBottom: 8 },
  hint: { ...typography.caption, color: colors.textMuted, marginBottom: 12 },
  childRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: spacing.md },
  childChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: radius.full,
    backgroundColor: colors.chipInactive,
  },
  childChipActive: {
    backgroundColor: colors.chipActive,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  childChipText: { ...typography.caption, fontWeight: '600', color: colors.textMuted },
  childChipTextActive: { color: colors.primaryDark },
  accountCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.borderLight,
    marginBottom: spacing.md,
    gap: 12,
  },
  childEmoji: { fontSize: 36 },
  accountMeta: { flex: 1 },
  accountName: { ...typography.body, fontWeight: '700', color: colors.text },
  accountEmail: { ...typography.caption, color: colors.textMuted, marginTop: 2 },
  editRow: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  editLink: { ...typography.caption, fontWeight: '600', color: colors.primaryDark },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.borderLight,
    marginBottom: spacing.md,
    gap: 8,
  },
  cardTitle: { ...typography.body, fontWeight: '700' },
  cardBody: { ...typography.caption, color: colors.textMuted },
  limitRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  limitLabel: { ...typography.body, fontWeight: '600' },
  limitValue: { ...typography.heading, color: colors.primary },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.full,
    backgroundColor: colors.chipInactive,
  },
  chipActive: { backgroundColor: colors.chipActive, borderWidth: 1, borderColor: colors.primary },
  chipText: { ...typography.caption, fontWeight: '600', color: colors.textMuted },
  chipTextActive: { color: colors.primary },
  boostList: { gap: 8, marginBottom: spacing.lg },
  boostItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  boostActive: { borderColor: colors.primary, backgroundColor: colors.chipActive },
  boostText: { ...typography.body, fontWeight: '600' },
  check: { color: colors.primary, fontWeight: '700', fontSize: 18 },
});
