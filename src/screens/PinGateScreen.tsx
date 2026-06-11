import { useEffect, useState } from 'react';
import { Alert, StyleSheet, Text } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { ScreenShell } from '../components/ScreenShell';
import { PinKeypad } from '../components/PinKeypad';
import { useKidScope } from '../context/KidScopeContext';
import { hasPin, verifyPin } from '../services/pinService';
import { colors, spacing, typography } from '../theme';
import { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'PinGate'>;

export function PinGateScreen({ navigation, route }: Props) {
  const { setAppMode } = useKidScope();
  const { targetMode } = route.params;
  const [pin, setPin] = useState('');
  const [pinReady, setPinReady] = useState(false);

  useEffect(() => {
    hasPin().then((ready) => {
      setPinReady(ready);
      if (!ready) {
        Alert.alert(
          'PIN not set',
          'Set a parent PIN in Settings before switching modes.',
          [{ text: 'OK', onPress: () => navigation.goBack() }],
        );
      }
    });
  }, [navigation]);

  const handleComplete = async (value: string) => {
    const ok = await verifyPin(value);
    if (!ok) {
      Alert.alert('Wrong PIN', 'Please try again.');
      setPin('');
      return;
    }
    setAppMode(targetMode);
    navigation.goBack();
  };

  return (
    <ScreenShell scroll={false} padded>
      <Ionicons name="lock-closed" size={40} color={colors.primary} style={styles.icon} />
      <Text style={styles.title}>
        {targetMode === 'child' ? 'Enter Parent PIN' : 'Parent Mode'}
      </Text>
      <Text style={styles.subtitle}>
        {targetMode === 'child'
          ? 'Enter your PIN to switch to child mode.'
          : 'Enter your PIN to return to the parent home screen.'}
      </Text>
      {pinReady ? (
        <PinKeypad
          pin={pin}
          onDigit={(d) => {
            const next = pin + d;
            setPin(next);
            if (next.length === 4) {
              handleComplete(next);
            }
          }}
          onDelete={() => setPin('')}
        />
      ) : null}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  icon: {
    alignSelf: 'center',
    marginTop: 80,
    marginBottom: spacing.lg,
  },
  title: {
    ...typography.title,
    textAlign: 'center',
    color: colors.text,
  },
  subtitle: {
    ...typography.body,
    textAlign: 'center',
    color: colors.textMuted,
    marginTop: 8,
    marginBottom: spacing.xxl,
  },
});
