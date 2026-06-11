import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { AVATARS, INTEREST_OPTIONS } from '../data/seedVideos';
import { colors, radius, spacing, typography } from '../theme';
import { ContentCategory } from '../types';

export const CHILD_AGES = [5, 6, 7, 8, 9, 10, 11, 12] as const;
export const CHILD_GRADES = [
  'Kindergarten',
  'Grade 1',
  'Grade 2',
  'Grade 3',
  'Grade 4',
  'Grade 5',
] as const;

export interface ChildProfileFormValues {
  name: string;
  age: number;
  grade: string;
  avatarId: string;
  interests: ContentCategory[];
}

interface ChildProfileFormProps {
  values: ChildProfileFormValues;
  onChange: (values: ChildProfileFormValues) => void;
}

export function ChildProfileForm({ values, onChange }: ChildProfileFormProps) {
  const { name, age, grade, avatarId, interests } = values;

  const patch = (partial: Partial<ChildProfileFormValues>) => {
    onChange({ ...values, ...partial });
  };

  const toggleInterest = (topic: ContentCategory) => {
    const next = interests.includes(topic)
      ? interests.filter((t) => t !== topic)
      : [...interests, topic];
    patch({ interests: next });
  };

  return (
    <View>
      <Text style={styles.section}>Choose an Avatar</Text>
      <View style={styles.avatarGrid}>
        {AVATARS.map((avatar) => (
          <Pressable
            key={avatar.id}
            onPress={() => patch({ avatarId: avatar.id })}
            style={[styles.avatar, avatarId === avatar.id && styles.avatarSelected]}
          >
            <Text style={styles.avatarEmoji}>{avatar.emoji}</Text>
            <Text style={styles.avatarName}>{avatar.name}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.section}>Child's Name</Text>
      <TextInput
        style={styles.input}
        value={name}
        onChangeText={(text) => patch({ name: text })}
        placeholder="Child's name"
      />

      <Text style={styles.section}>Age</Text>
      <View style={styles.pickerRow}>
        {CHILD_AGES.map((a) => (
          <Pressable
            key={a}
            onPress={() => patch({ age: a })}
            style={[styles.chip, age === a && styles.chipActive]}
          >
            <Text style={[styles.chipText, age === a && styles.chipTextActive]}>{a}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.section}>Grade</Text>
      <View style={styles.pickerRow}>
        {CHILD_GRADES.map((g) => (
          <Pressable
            key={g}
            onPress={() => patch({ grade: g })}
            style={[styles.chip, grade === g && styles.chipActive]}
          >
            <Text style={[styles.chipText, grade === g && styles.chipTextActive]} numberOfLines={1}>
              {g.replace('Grade ', 'G').replace('Kindergarten', 'K')}
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.interestHeader}>
        <Text style={styles.section}>Interests</Text>
        <Text style={styles.pickCount}>{interests.length} selected</Text>
      </View>
      <View style={styles.interestGrid}>
        {INTEREST_OPTIONS.map((topic) => (
          <Pressable
            key={topic}
            onPress={() => toggleInterest(topic)}
            style={[styles.interestChip, interests.includes(topic) && styles.chipActive]}
          >
            <Text style={[styles.chipText, interests.includes(topic) && styles.chipTextActive]}>
              {topic}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 8,
    marginTop: spacing.md,
  },
  avatarGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  avatar: {
    width: 76,
    alignItems: 'center',
    padding: 8,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  avatarSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.chipActive,
  },
  avatarEmoji: { fontSize: 36 },
  avatarName: { ...typography.small, marginTop: 4 },
  input: {
    borderWidth: 1,
    borderColor: colors.borderLight,
    borderRadius: radius.lg,
    padding: 16,
    backgroundColor: colors.surface,
    ...typography.body,
    color: colors.text,
  },
  pickerRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: radius.full,
    backgroundColor: colors.chipInactive,
  },
  chipActive: {
    backgroundColor: colors.chipActive,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  chipText: { ...typography.small, color: colors.textMuted, fontWeight: '600' },
  chipTextActive: { color: colors.primaryDark },
  interestHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pickCount: { ...typography.small, color: colors.textMuted },
  interestGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  interestChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: radius.full,
    backgroundColor: colors.chipInactive,
  },
});
