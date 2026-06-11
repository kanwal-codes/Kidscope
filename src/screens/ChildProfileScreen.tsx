import { useState } from 'react';
import { Alert, StyleSheet, Text } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ChildProfileForm, ChildProfileFormValues } from '../components/ChildProfileForm';
import { ScreenShell } from '../components/ScreenShell';
import { PrimaryButton } from '../components/PrimaryButton';
import { useKidScope } from '../context/KidScopeContext';
import { createChild } from '../services/childService';
import { colors, spacing, typography } from '../theme';
import { ContentCategory, RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'ChildProfile'>;

const INITIAL: ChildProfileFormValues = {
  name: 'Alex',
  age: 8,
  grade: 'Grade 3',
  avatarId: 'leo',
  interests: ['Science', 'Sports'],
};

export function ChildProfileScreen(_props: Props) {
  const { parent, registerChild } = useKidScope();
  const [form, setForm] = useState<ChildProfileFormValues>(INITIAL);
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!parent) return;
    const name = form.name.trim();
    if (!name) {
      Alert.alert('Name required', "Please enter your child's name.");
      return;
    }
    if (form.interests.length === 0) {
      Alert.alert('Pick interests', 'Select at least one interest.');
      return;
    }
    setLoading(true);
    try {
      const child = await createChild(parent.id, {
        name,
        age: form.age,
        grade: form.grade,
        avatarId: form.avatarId,
        interests: form.interests as ContentCategory[],
        screenTimeLimitMinutes: 60,
      });
      await registerChild(child);
    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : 'Could not save profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenShell>
      <Text style={styles.title}>Create Child Profile</Text>
      <Text style={styles.subtitle}>
        Tell us about your child to personalize their journey.
      </Text>

      <ChildProfileForm values={form} onChange={setForm} />

      <PrimaryButton
        label="Save Profile"
        icon="arrow-forward"
        loading={loading}
        onPress={handleSave}
        style={styles.save}
      />
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  title: {
    ...typography.title,
    color: colors.text,
    marginTop: spacing.md,
  },
  subtitle: {
    ...typography.body,
    color: colors.textMuted,
    marginTop: 8,
    marginBottom: spacing.lg,
  },
  save: {
    marginTop: spacing.xl,
  },
});
