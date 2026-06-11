import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Video as ExpoVideo, ResizeMode } from 'expo-av';
import { Ionicons } from '@expo/vector-icons';
import { PrimaryButton } from '../components/PrimaryButton';
import { useKidScope } from '../context/KidScopeContext';
import { useRecordWatchMutation, useWatchHistory } from '../hooks/useKidScopeQueries';
import { getTodayWatchMinutes } from '../lib/watchProgress';
import { colors, radius, spacing, typography } from '../theme';
import { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'VideoPlayer'>;

export function VideoPlayerScreen({ navigation, route }: Props) {
  const { videos, child, quizzes } = useKidScope();
  const video = videos.find((v) => v.id === route.params.videoId);
  const videoRef = useRef<ExpoVideo>(null);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(1);
  const recordedRef = useRef(false);
  const recordWatch = useRecordWatchMutation(child?.id);
  const { data: watchHistory = [] } = useWatchHistory(child?.id);

  const limit = child?.screenTimeLimitMinutes ?? 60;
  const todayMinutes = getTodayWatchMinutes(watchHistory);
  const limitReached = todayMinutes >= limit;

  useEffect(() => {
    if (limitReached) {
      videoRef.current?.pauseAsync();
    }
  }, [limitReached]);

  useEffect(() => {
    return () => {
      if (child && video && !recordedRef.current && position > 10) {
        recordedRef.current = true;
        recordWatch.mutate({ video, seconds: Math.round(position) });
      }
    };
  }, [child, video, position, recordWatch]);

  if (!video) {
    return (
      <View style={styles.center}>
        <Text>Video not found</Text>
      </View>
    );
  }

  const linkedQuiz = quizzes.find((q) => q.videoId === video.id);
  const progress = duration > 0 ? position / duration : 0;

  return (
    <View style={styles.container}>
      <Pressable style={styles.back} onPress={() => navigation.goBack()}>
        <Ionicons name="chevron-back" size={28} color="#fff" />
      </Pressable>

      <View style={styles.videoWrap}>
        <ExpoVideo
          ref={videoRef}
          style={styles.video}
          source={{ uri: video.videoUrl }}
          useNativeControls={!limitReached}
          resizeMode={ResizeMode.CONTAIN}
          onPlaybackStatusUpdate={(status) => {
            if (!status.isLoaded) return;
            setPosition((status.positionMillis ?? 0) / 1000);
            setDuration((status.durationMillis ?? 1) / 1000);
          }}
        />
        {limitReached ? (
          <View style={styles.limitOverlay}>
            <Ionicons name="time-outline" size={40} color={colors.textOnPrimary} />
            <Text style={styles.limitTitle}>Daily limit reached</Text>
            <Text style={styles.limitBody}>
              {child?.name ?? 'You'} watched {todayMinutes} min today (limit {limit} min).
              Ask a parent to adjust the limit in Settings.
            </Text>
            <PrimaryButton
              label="Go Back"
              onPress={() => navigation.goBack()}
              style={styles.limitBtn}
            />
          </View>
        ) : null}
      </View>

      <View style={styles.info}>
        <Text style={styles.title}>{video.title}</Text>
        <Text style={styles.meta}>
          {video.category} · {video.durationMinutes} min · {todayMinutes}/{limit} min today
        </Text>
        <Text style={styles.desc}>{video.description}</Text>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
        </View>
        {linkedQuiz && !limitReached ? (
          <Pressable
            style={styles.quizBtn}
            onPress={() => navigation.navigate('Quiz', { quizId: linkedQuiz.id })}
          >
            <Ionicons name="help-circle" size={20} color="#fff" />
            <Text style={styles.quizBtnText}>Take Quiz (+{linkedQuiz.pointsReward} pts)</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  back: { position: 'absolute', top: 56, left: 16, zIndex: 10 },
  videoWrap: { position: 'relative', marginTop: 80 },
  video: { width: '100%', height: 280 },
  limitOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  limitTitle: { ...typography.heading, color: colors.textOnPrimary, marginTop: 12 },
  limitBody: {
    ...typography.body,
    color: colors.textOnPrimary,
    textAlign: 'center',
    marginTop: 8,
    opacity: 0.9,
  },
  limitBtn: { marginTop: spacing.lg, alignSelf: 'stretch' },
  info: {
    flex: 1,
    backgroundColor: colors.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -20,
    padding: spacing.lg,
  },
  title: { ...typography.heading, color: colors.text },
  meta: { ...typography.caption, color: colors.textMuted, marginTop: 4 },
  desc: { ...typography.body, color: colors.textMuted, marginTop: 12, lineHeight: 22 },
  progressTrack: {
    height: 6,
    backgroundColor: colors.border,
    borderRadius: 3,
    marginTop: spacing.lg,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: colors.primary },
  quizBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.primary,
    marginTop: spacing.lg,
    padding: 16,
    borderRadius: radius.lg,
  },
  quizBtnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
