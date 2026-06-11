import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { ScreenShell } from '../components/ScreenShell';
import { PrimaryButton } from '../components/PrimaryButton';
import { useKidScope } from '../context/KidScopeContext';
import { isFirebaseConfigured } from '../config/firebase';
import { resetParentPassword, updateParentProfile } from '../services/authService';
import { colors, radius, spacing, typography } from '../theme';
import { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'EditParentProfile'>;

export function EditParentProfileScreen({ navigation }: Props) {
  const { parent, setParent } = useKidScope();
  const [displayName, setDisplayName] = useState(parent?.displayName ?? '');
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!parent) return;
    const trimmed = displayName.trim();
    if (!trimmed) {
      Alert.alert('Name required', 'Please enter your display name.');
      return;
    }
    setLoading(true);
    try {
      const updated = await updateParentProfile(parent.id, {
        displayName: trimmed,
        email: parent.email,
      });
      setParent(updated);
      Alert.alert('Saved', 'Your profile has been updated.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : 'Could not save profile');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    if (!parent?.email) return;
    if (!isFirebaseConfigured) {
      Alert.alert('Demo mode', 'Password reset requires Firebase.');
      return;
    }
    try {
      await resetParentPassword(parent.email);
      Alert.alert('Email sent', 'Check your inbox for a password reset link.');
    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : 'Could not send reset email');
    }
  };

  return (
    <ScreenShell>
      <Pressable onPress={() => navigation.goBack()} style={styles.back}>
        <Ionicons name="arrow-back" size={22} color={colors.text} />
        <Text style={styles.backText}>Back</Text>
      </Pressable>

      <Text style={styles.title}>Edit Parent Profile</Text>
      <Text style={styles.subtitle}>Update how your name appears in the app.</Text>

      <Text style={styles.label}>Display name</Text>
      <TextInput
        style={styles.input}
        value={displayName}
        onChangeText={setDisplayName}
        placeholder="Your name"
        autoCapitalize="words"
      />

      <Text style={styles.label}>Email</Text>
      <View style={styles.readOnly}>
        <Text style={styles.readOnlyText}>{parent?.email}</Text>
        <Text style={styles.hint}>Email cannot be changed in the app.</Text>
      </View>

      <PrimaryButton
        label="Save Changes"
        onPress={handleSave}
        loading={loading}
        style={styles.save}
      />

      <View style={styles.divider} />

      <Text style={styles.section}>Password</Text>
      <Text style={styles.hintBlock}>
        Send a reset link to your email to choose a new password.
      </Text>
      <PrimaryButton
        label="Send Password Reset Email"
        variant="secondary"
        onPress={handlePasswordReset}
      />
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  back: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: spacing.md },
  backText: { ...typography.body, fontWeight: '600', color: colors.text },
  title: { ...typography.title, color: colors.text },
  subtitle: { ...typography.body, color: colors.textMuted, marginTop: 8, marginBottom: spacing.lg },
  label: { ...typography.caption, fontWeight: '700', color: colors.text, marginBottom: 8 },
  input: {
    borderWidth: 1,
    borderColor: colors.borderLight,
    borderRadius: radius.lg,
    padding: 16,
    backgroundColor: colors.surface,
    ...typography.body,
    color: colors.text,
    marginBottom: spacing.md,
  },
  readOnly: {
    backgroundColor: colors.primaryLight,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  readOnlyText: { ...typography.body, fontWeight: '600', color: colors.text },
  hint: { ...typography.small, color: colors.textMuted, marginTop: 4 },
  save: { marginTop: spacing.sm },
  divider: {
    height: 1,
    backgroundColor: colors.borderLight,
    marginVertical: spacing.xl,
  },
  section: { ...typography.subheading, marginBottom: 8 },
  hintBlock: { ...typography.caption, color: colors.textMuted, marginBottom: spacing.md },
});
