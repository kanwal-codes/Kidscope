import { useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, View } from 'react-native';
import { PrimaryButton } from './PrimaryButton';
import { isFirebaseConfigured } from '../config/firebase';
import { hasPin, setDemoPin, setParentPin } from '../services/pinService';
import { colors, radius, spacing, typography } from '../theme';

export function PinSetupCard() {
  const [pin, setPin] = useState('');
  const [confirm, setConfirm] = useState('');
  const [configured, setConfigured] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    hasPin().then(setConfigured);
  }, []);

  const handleSave = async () => {
    if (pin.length !== 4 || confirm.length !== 4) {
      Alert.alert('Invalid PIN', 'Enter a 4-digit PIN in both fields.');
      return;
    }
    if (pin !== confirm) {
      Alert.alert('PIN mismatch', 'PINs do not match. Try again.');
      return;
    }
    setLoading(true);
    try {
      await setParentPin(pin);
      setConfigured(true);
      setPin('');
      setConfirm('');
      Alert.alert('PIN saved', 'Your parent PIN is ready.');
    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : 'Could not save PIN.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoPin = async () => {
    setLoading(true);
    try {
      await setDemoPin();
      setConfigured(true);
      Alert.alert('Demo PIN set', 'Use 1234 to switch modes.');
    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : 'Could not set PIN.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Secure mode switching</Text>
      <Text style={styles.cardBody}>
        {configured
          ? 'PIN is configured. Enter it when switching between parent and child mode.'
          : 'Set a 4-digit PIN to protect parent controls.'}
      </Text>

      {!configured ? (
        <>
          <TextInput
            style={styles.input}
            value={pin}
            onChangeText={(v) => setPin(v.replace(/\D/g, '').slice(0, 4))}
            placeholder="New PIN"
            keyboardType="number-pad"
            secureTextEntry
            maxLength={4}
          />
          <TextInput
            style={styles.input}
            value={confirm}
            onChangeText={(v) => setConfirm(v.replace(/\D/g, '').slice(0, 4))}
            placeholder="Confirm PIN"
            keyboardType="number-pad"
            secureTextEntry
            maxLength={4}
          />
          <PrimaryButton label="Save PIN" onPress={handleSave} loading={loading} />
          {!isFirebaseConfigured ? (
            <PrimaryButton
              label="Quick demo PIN (1234)"
              variant="secondary"
              onPress={handleDemoPin}
              loading={loading}
              style={styles.demoBtn}
            />
          ) : null}
        </>
      ) : (
        <Text style={styles.ok}>✓ PIN active</Text>
      )}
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
    letterSpacing: 4,
    textAlign: 'center',
  },
  demoBtn: { marginTop: 4 },
  ok: { ...typography.caption, color: colors.success, fontWeight: '700' },
});
