import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { LegendList } from '@legendapp/list/react-native';
import { ChildScreenHeader } from '../components/ChildScreenHeader';
import { ScreenShell } from '../components/ScreenShell';
import { VideoCard } from '../components/VideoCard';
import { useKidScope } from '../context/KidScopeContext';
import { TOPIC_ICONS } from '../data/seedVideos';
import { colors, radius, spacing, typography } from '../theme';
import { ChildTabParamList, ContentCategory, RootStackParamList, Video } from '../types';

type ExploreRow =
  | { type: 'header'; category: ContentCategory }
  | { type: 'video'; video: Video };

type ExploreRoute = RouteProp<ChildTabParamList, 'ChildExplore'>;

function buildExploreRows(videos: Video[], filter?: ContentCategory): ExploreRow[] {
  const filtered = filter ? videos.filter((v) => v.category === filter) : videos;
  const byCategory = filtered.reduce<Record<string, Video[]>>((acc, video) => {
    if (!acc[video.category]) acc[video.category] = [];
    acc[video.category].push(video);
    return acc;
  }, {});

  const rows: ExploreRow[] = [];
  (Object.keys(byCategory) as ContentCategory[]).forEach((category) => {
    rows.push({ type: 'header', category });
    byCategory[category].forEach((video) => rows.push({ type: 'video', video }));
  });
  return rows;
}

export function ChildExploreScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<ExploreRoute>();
  const categoryFilter = route.params?.category;
  const { videos } = useKidScope();

  const rows = useMemo(
    () => buildExploreRows(videos, categoryFilter),
    [videos, categoryFilter],
  );

  const clearFilter = () => {
    navigation.setParams({ category: undefined });
  };

  return (
    <ScreenShell scroll={false} padded={false} safeAreaTop={false}>
      <ChildScreenHeader title="Explore" />
      <View style={styles.intro}>
        <Text style={styles.title}>Explore</Text>
        <Text style={styles.subtitle}>
          Browse by topic — no infinite scroll, just good picks.
        </Text>
        {categoryFilter ? (
          <Pressable style={styles.filterChip} onPress={clearFilter}>
            <Text style={styles.filterText}>
              {TOPIC_ICONS[categoryFilter]} {categoryFilter}
            </Text>
            <Text style={styles.filterClear}>✕ Clear</Text>
          </Pressable>
        ) : null}
      </View>

      {rows.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>No videos in this topic yet.</Text>
          {categoryFilter ? (
            <Pressable onPress={clearFilter}>
              <Text style={styles.emptyLink}>Show all topics</Text>
            </Pressable>
          ) : null}
        </View>
      ) : (
        <LegendList
          data={rows}
          keyExtractor={(item, index) =>
            item.type === 'header' ? `h-${item.category}` : `v-${item.video.id}-${index}`
          }
          recycleItems
          estimatedItemSize={180}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => {
            if (item.type === 'header') {
              return (
                <Text style={styles.categoryTitle}>
                  {TOPIC_ICONS[item.category]} {item.category}
                </Text>
              );
            }
            return (
              <VideoCard
                video={item.video}
                compact
                onPress={() =>
                  navigation.navigate('VideoPlayer', { videoId: item.video.id })
                }
              />
            );
          }}
        />
      )}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  intro: { paddingHorizontal: spacing.lg, paddingTop: spacing.md },
  title: { ...typography.title, color: colors.text },
  subtitle: { ...typography.body, color: colors.textMuted, marginBottom: spacing.md },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.primaryLight,
    borderRadius: radius.full,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  filterText: { ...typography.caption, fontWeight: '600', color: colors.primaryDark },
  filterClear: { ...typography.small, color: colors.primary, fontWeight: '600' },
  list: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl },
  categoryTitle: { ...typography.subheading, marginTop: spacing.md, marginBottom: 12 },
  empty: {
    marginHorizontal: spacing.lg,
    padding: spacing.xl,
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  emptyText: { ...typography.body, color: colors.textMuted, textAlign: 'center' },
  emptyLink: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
    marginTop: 12,
  },
});
