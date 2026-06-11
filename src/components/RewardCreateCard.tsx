import { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, View } from 'react-native';
import { PrimaryButton } from './PrimaryButton';
import { colors, radius, spacing, typography } from '../theme';

interface RewardCreateCardProps {
  onCreate: (title: string, pointsRequired: number) => Promise<void>;
  loading?: boolean;
}

export function RewardCreateCard({ onCreate, loading }: RewardCreateCardProps) {
  const [title, setTitle] = useState('Movie Night');
  const [points, setPoints] = useState('500');

  const handleCreate = async () => {
    const trimmed = title.trim();
    const pts = parseInt(points, 10);
    if (!trimmed) {
      Alert.alert('Title required', 'Give the reward a name.');
      return;
    }
    if (!Number.isFinite(pts) || pts < 10) {
      Alert.alert('Invalid points', 'Points must be at least 10.');
      return;
    }
    await onCreate(trimmed, pts);
    Alert.alert('Reward created', `${trimmed} for ${pts} points.`);
  };

  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Create a reward</Text>
      <Text style={styles.cardBody}>Motivate your child with a goal they can work toward.</Text>
      <TextInput
        style={styles.input}
        value={title}
        onChangeText={setTitle}
        placeholder="Reward name"
      />
      <TextInput
        style={styles.input}
        value={points}
        onChangeText={(v) => setPoints(v.replace(/\D/g, ''))}
        placeholder="Points required"
        keyboardType="number-pad"
      />
      <PrimaryButton label="Create Reward" onPress={handleCreate} loading={loading} />
    </View>
  );
}

const styles = StyleSheet.create({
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
  input: {
    borderWidth: 1,
    borderColor: colors.borderLight,
    borderRadius: radius.lg,
    padding: 14,
    backgroundColor: colors.background,
    ...typography.body,
  },
});
