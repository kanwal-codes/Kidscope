import { Pressable, StyleSheet, Text, View } from 'react-native';
import { TOPIC_ICONS } from '../data/seedVideos';
import { colors, topicTileColors, typography } from '../theme';
import { ContentCategory } from '../types';

interface TopicChipProps {
  topic: ContentCategory;
  onPress?: () => void;
}

export function TopicChip({ topic, onPress }: TopicChipProps) {
  const tileBg = topicTileColors[topic] ?? colors.chipInactive;

  return (
    <Pressable style={styles.topic} onPress={onPress} disabled={!onPress}>
      <View style={[styles.iconTile, { backgroundColor: tileBg }]}>
        <Text style={styles.topicIcon}>{TOPIC_ICONS[topic] ?? '📺'}</Text>
      </View>
      <Text style={styles.topicLabel}>{topic}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  topic: { alignItems: 'center', marginRight: 16, width: 64 },
  iconTile: {
    width: 60,
    height: 60,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  topicIcon: { fontSize: 24 },
  topicLabel: { ...typography.small, color: colors.text, textAlign: 'center' },
});
