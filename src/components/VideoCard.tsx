import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, typography } from '../theme';
import { Video } from '../types';

interface VideoCardProps {
  video: Video;
  onPress: () => void;
  compact?: boolean;
  progress?: number;
}

export function VideoCard({ video, onPress, compact, progress }: VideoCardProps) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.card, compact && styles.compact]}
    >
      <View style={styles.thumbWrap}>
        <Image source={{ uri: video.thumbnailUrl }} style={styles.thumb} />
        <View style={styles.playOverlay}>
          <Ionicons name="play" size={compact ? 24 : 30} color="#fff" />
        </View>
        {progress !== undefined && progress > 0 ? (
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
          </View>
        ) : null}
      </View>
      <View style={styles.meta}>
        <Text style={styles.title} numberOfLines={2}>
          {video.title}
        </Text>
        <Text style={styles.subtitle}>
          {video.category} · {video.durationMinutes} min
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 240,
    marginRight: 16,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  compact: {
    width: '100%',
    marginRight: 0,
    marginBottom: 12,
  },
  thumbWrap: {
    height: 128,
    position: 'relative',
  },
  thumb: {
    width: '100%',
    height: '100%',
  },
  playOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressTrack: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primaryDark,
  },
  meta: {
    padding: 12,
  },
  title: {
    ...typography.subheading,
    fontSize: 15,
    color: colors.text,
  },
  subtitle: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: 4,
  },
});
