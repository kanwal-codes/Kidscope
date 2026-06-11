import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { CompositeNavigationProp } from '@react-navigation/native';
import { LegendList } from '@legendapp/list/react-native';
import { Ionicons } from '@expo/vector-icons';
import { ChildScreenHeader } from '../components/ChildScreenHeader';
import { VideoCard } from '../components/VideoCard';
import { TopicChip } from '../components/TopicChip';
import { useKidScope } from '../context/KidScopeContext';
import { useWatchHistory } from '../hooks/useKidScopeQueries';
import {
  getContinueWatching,
  getDailyGoalProgress,
} from '../lib/watchProgress';
import { colors, radius, shadows, spacing, typography } from '../theme';
import { ChildTabParamList, ContentCategory, RootStackParamList, Video } from '../types';

type HomeRow =
  | { type: 'hero' }
  | { type: 'section'; title: string }
  | { type: 'continue-carousel' }
  | { type: 'topics-row' }
  | { type: 'recommended'; video: Video };

type Nav = CompositeNavigationProp<
  BottomTabNavigationProp<ChildTabParamList, 'ChildHome'>,
  NativeStackNavigationProp<RootStackParamList>
>;

function sortVideos(videos: Video[], boosted: ContentCategory[]): Video[] {
  return [...videos].sort((a, b) => {
    const aBoost = boosted.includes(a.category) ? 1 : 0;
    const bBoost = boosted.includes(b.category) ? 1 : 0;
    return bBoost - aBoost;
  });
}

function buildHomeRows(
  videos: Video[],
  interests: ContentCategory[],
  boosted: ContentCategory[],
  hasContinue: boolean,
): HomeRow[] {
  const sorted = sortVideos(videos, boosted);
  const rows: HomeRow[] = [{ type: 'hero' }];

  if (hasContinue) {
    rows.push({ type: 'section', title: 'Continue Watching' });
    rows.push({ type: 'continue-carousel' });
  }

  if (interests.length > 0) {
    rows.push({ type: 'section', title: 'Explore Topics' });
    rows.push({ type: 'topics-row' });
  }

  rows.push({ type: 'section', title: 'Recommended for You' });
  sorted.slice(0, 4).forEach((video) => rows.push({ type: 'recommended', video }));
  return rows;
}

export function ChildHomeScreen() {
  const navigation = useNavigation<Nav>();
  const { child, videos } = useKidScope();
  const { data: watchHistory = [] } = useWatchHistory(child?.id);
  const limit = child?.screenTimeLimitMinutes ?? 60;
  const dailyGoal = getDailyGoalProgress(watchHistory, limit);
  const continueWatching = getContinueWatching(videos, watchHistory);
  const interests = child?.interests ?? [];
  const rows = buildHomeRows(
    videos,
    interests,
    child?.boostedTopics ?? [],
    continueWatching.length > 0,
  );

  const openVideo = (videoId: string) =>
    navigation.navigate('VideoPlayer', { videoId });

  const openTopic = (topic: ContentCategory) =>
    navigation.navigate('ChildExplore', { category: topic });

  return (
    <View style={styles.safe}>
      <ChildScreenHeader />

      <LegendList
        data={rows}
        keyExtractor={(item, index) => `${item.type}-${index}`}
        recycleItems
        estimatedItemSize={120}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => {
          switch (item.type) {
            case 'hero':
              return (
                <View style={styles.padded}>
                  <Text style={styles.hello}>Hey {child?.name ?? 'friend'}! 👋</Text>
                  <Text style={styles.sub}>Ready to learn something awesome?</Text>
                  <View style={[styles.goalCard, shadows.card]}>
                    <View style={styles.goalIconWrap}>
                      <Ionicons name="time-outline" size={20} color={colors.textOnPrimary} />
                    </View>
                    <View style={styles.goalMeta}>
                      <Text style={styles.goalTitle}>Daily Goal</Text>
                      <Text style={styles.goalSub}>
                        {dailyGoal.remainingMinutes > 0
                          ? `${dailyGoal.remainingMinutes} mins remaining today`
                          : 'Daily limit reached — great job!'}
                      </Text>
                    </View>
                    <Text style={styles.goalPct}>{dailyGoal.percent}%</Text>
                  </View>
                </View>
              );
            case 'section':
              return (
                <Text style={[styles.section, styles.padded]}>{item.title}</Text>
              );
            case 'continue-carousel':
              return (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.carousel}
                >
                  {continueWatching.map(({ video, progress }) => (
                    <VideoCard
                      key={video.id}
                      video={video}
                      progress={progress}
                      onPress={() => openVideo(video.id)}
                    />
                  ))}
                </ScrollView>
              );
            case 'topics-row':
              return (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.topicScroll}
                >
                  {interests.map((topic) => (
                    <TopicChip
                      key={topic}
                      topic={topic}
                      onPress={() => openTopic(topic)}
                    />
                  ))}
                </ScrollView>
              );
            case 'recommended':
              return (
                <View style={styles.padded}>
                  <VideoCard
                    video={item.video}
                    compact
                    onPress={() => openVideo(item.video.id)}
                  />
                </View>
              );
            default: {
              const _exhaustive: never = item;
              return _exhaustive;
            }
          }
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  listContent: { paddingBottom: 100 },
  padded: { paddingHorizontal: spacing.lg },
  hello: { ...typography.title, color: colors.text },
  sub: { ...typography.body, color: colors.textMuted, marginBottom: spacing.md },
  goalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  goalIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  goalMeta: { flex: 1 },
  goalTitle: { ...typography.caption, fontWeight: '600', color: colors.textOnPrimary },
  goalSub: { ...typography.small, color: colors.textOnPrimary, opacity: 0.9 },
  goalPct: { ...typography.small, fontWeight: '700', color: colors.textOnPrimary },
  section: { ...typography.subheading, marginBottom: 12, marginTop: 8 },
  carousel: { paddingLeft: spacing.lg, paddingBottom: 8 },
  topicScroll: { paddingLeft: spacing.lg, paddingBottom: 8 },
});
