import { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { ChildProfileForm, ChildProfileFormValues } from '../components/ChildProfileForm';
import { ScreenShell } from '../components/ScreenShell';
import { PrimaryButton } from '../components/PrimaryButton';
import { useKidScope } from '../context/KidScopeContext';
import { useUpdateChildMutation } from '../hooks/useKidScopeQueries';
import { colors, spacing, typography } from '../theme';
import { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'EditChildProfile'>;

function childToFormValues(child: NonNullable<ReturnType<typeof useKidScope>['child']>): ChildProfileFormValues {
  return {
    name: child.name,
    age: child.age,
    grade: child.grade,
    avatarId: child.avatarId,
    interests: child.interests,
  };
}

export function EditChildProfileScreen({ navigation }: Props) {
  const { child, updateChildProfile } = useKidScope();
  const updateChild = useUpdateChildMutation(child?.id);
  const [form, setForm] = useState<ChildProfileFormValues | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (child) {
      setForm(childToFormValues(child));
    }
  }, [child]);

  const handleSave = async () => {
    if (!child || !form) return;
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
      const updates = {
        name,
        age: form.age,
        grade: form.grade,
        avatarId: form.avatarId,
        interests: form.interests,
      };
      await updateChild.mutateAsync(updates);
      const updated = { ...child, ...updates };
      updateChildProfile(updated);
      Alert.alert('Saved', `${name}'s profile has been updated.`, [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : 'Could not save profile');
    } finally {
      setLoading(false);
    }
  };

  if (!child || !form) {
    return (
      <ScreenShell>
        <Text>No child profile selected.</Text>
      </ScreenShell>
    );
  }

  return (
    <ScreenShell>
      <Pressable onPress={() => navigation.goBack()} style={styles.back}>
        <Ionicons name="arrow-back" size={22} color={colors.text} />
        <Text style={styles.backText}>Back</Text>
      </Pressable>

      <Text style={styles.title}>Edit Child Profile</Text>
      <Text style={styles.subtitle}>
        Update {child.name}'s avatar, age, grade, and interests.
      </Text>

      <ChildProfileForm values={form} onChange={setForm} />

      <PrimaryButton
        label="Save Changes"
        loading={loading}
        onPress={handleSave}
        style={styles.save}
      />
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  back: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: spacing.md },
  backText: { ...typography.body, fontWeight: '600', color: colors.text },
  title: { ...typography.title, color: colors.text },
  subtitle: { ...typography.body, color: colors.textMuted, marginTop: 8, marginBottom: spacing.sm },
  save: { marginTop: spacing.xl, marginBottom: spacing.xxl },
});
