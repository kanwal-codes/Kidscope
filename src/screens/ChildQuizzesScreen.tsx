import { Pressable, StyleSheet, Text } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { LegendList } from '@legendapp/list/react-native';
import { ChildScreenHeader } from '../components/ChildScreenHeader';
import { ScreenShell } from '../components/ScreenShell';
import { useKidScope } from '../context/KidScopeContext';
import { colors, radius, spacing, typography } from '../theme';
import { Quiz, RootStackParamList } from '../types';

export function ChildQuizzesScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { quizzes, videos, child } = useKidScope();
  const completedIds = child?.completedQuizIds ?? [];

  return (
    <ScreenShell scroll={false} padded={false} safeAreaTop={false}>
      <ChildScreenHeader title="Quizzes" />
      <Text style={styles.title}>Quizzes</Text>
      <Text style={styles.subtitle}>Watch a video, then test what you learned.</Text>
      <LegendList
        data={quizzes}
        keyExtractor={(item) => item.id}
        recycleItems
        estimatedItemSize={100}
        contentContainerStyle={styles.list}
        renderItem={({ item }: { item: Quiz }) => {
          const video = videos.find((v) => v.id === item.videoId);
          const done = completedIds.includes(item.id);
          return (
            <Pressable
              style={[styles.card, done && styles.cardDone]}
              onPress={() => navigation.navigate('Quiz', { quizId: item.id })}
            >
              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.cardSub}>After: {video?.title ?? 'Video'}</Text>
              <Text style={styles.points}>
                {done ? '✓ Completed' : `+${item.pointsReward} points`}
              </Text>
            </Pressable>
          );
        }}
      />
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  title: { ...typography.title, marginTop: spacing.md, paddingHorizontal: spacing.lg },
  subtitle: {
    ...typography.body,
    color: colors.textMuted,
    marginBottom: spacing.lg,
    paddingHorizontal: spacing.lg,
  },
  list: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl },
  card: {
    backgroundColor: colors.peach,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  cardTitle: { ...typography.subheading, color: colors.peachTextDark },
  cardSub: { ...typography.caption, color: colors.peachText, marginTop: 4 },
  points: { ...typography.caption, color: colors.success, fontWeight: '700', marginTop: 8 },
  cardDone: { backgroundColor: colors.successBgMuted, borderColor: colors.successBg },
});
