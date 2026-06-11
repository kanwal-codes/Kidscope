import { useState } from 'react';
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { ScreenShell } from '../components/ScreenShell';
import { BrandHeader } from '../components/BrandHeader';
import { PrimaryButton } from '../components/PrimaryButton';
import { useKidScope } from '../context/KidScopeContext';
import { isFirebaseConfigured } from '../config/firebase';
import { resetParentPassword, signInParent, signUpParent } from '../services/authService';
import { getChildrenForParent } from '../services/childService';
import { getActiveChildId, setActiveChildId } from '../services/activeChildService';
import { colors, radius, spacing, typography } from '../theme';
import { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  const { setParent, setChild } = useKidScope();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleForgotPassword = async () => {
    if (!isFirebaseConfigured) {
      Alert.alert('Demo mode', 'Password reset requires Firebase. Configure .env for production.');
      return;
    }
    if (!email) {
      Alert.alert('Enter email', 'Type your email above to reset your password.');
      return;
    }
    try {
      await resetParentPassword(email);
      Alert.alert('Check your inbox', 'We sent a password reset link to your email.');
    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : 'Could not send reset email');
    }
  };

  const handleSubmit = async () => {
    if (!email || !password) {
      Alert.alert('Missing info', 'Please enter email and password.');
      return;
    }
    setLoading(true);
    try {
      const profile = isSignUp
        ? await signUpParent(email, password, email.split('@')[0])
        : await signInParent(email, password);
      setParent(profile);
      const kids = await getChildrenForParent(profile.id);
      if (kids.length > 0) {
        const storedId = await getActiveChildId();
        const active = kids.find((k) => k.id === storedId) ?? kids[0];
        setChild(active);
        await setActiveChildId(active.id);
      }
    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenShell>
      <Pressable onPress={() => navigation.goBack()} style={styles.back}>
        <Ionicons name="arrow-back" size={22} color={colors.text} />
        <Text style={styles.backText}>KidScope</Text>
      </Pressable>
      <View style={styles.card}>
        <BrandHeader subtitle="Parent sign in to manage your child's journey." />
        <View style={styles.field}>
          <Text style={styles.label}>Email Address</Text>
          <View style={styles.inputWrap}>
            <Ionicons name="mail-outline" size={20} color={colors.textMuted} />
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="parent@email.com"
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>
        </View>
        <View style={styles.field}>
          <Text style={styles.label}>Password</Text>
          <View style={styles.inputWrap}>
            <Ionicons name="lock-closed-outline" size={18} color={colors.textMuted} />
            <TextInput
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              placeholder="••••••••"
              secureTextEntry={!showPassword}
            />
            <Pressable onPress={() => setShowPassword(!showPassword)}>
              <Ionicons
                name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                size={20}
                color={colors.textMuted}
              />
            </Pressable>
          </View>
        </View>
        {!isSignUp ? (
          <Pressable onPress={handleForgotPassword}>
            <Text style={styles.forgot}>Forgot password?</Text>
          </Pressable>
        ) : null}
        <PrimaryButton
          label={isSignUp ? 'Create Account' : 'Log In'}
          icon="arrow-forward"
          loading={loading}
          onPress={handleSubmit}
          style={styles.submit}
        />
        <Pressable onPress={() => setIsSignUp(!isSignUp)}>
          <Text style={styles.switch}>
            {isSignUp ? 'Already have an account? Log in' : "Don't have an account? Sign up"}
          </Text>
        </Pressable>
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  back: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: spacing.lg,
  },
  backText: {
    ...typography.subheading,
    color: colors.text,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  field: {
    marginTop: spacing.lg,
  },
  label: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
    marginLeft: 4,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: colors.borderLight,
    borderRadius: radius.lg,
    paddingHorizontal: 16,
    height: 56,
    backgroundColor: colors.background,
  },
  input: {
    flex: 1,
    ...typography.body,
    color: colors.text,
  },
  forgot: {
    ...typography.caption,
    color: colors.primaryDark,
    fontWeight: '600',
    textAlign: 'right',
    marginTop: spacing.sm,
  },
  submit: {
    marginTop: spacing.md,
  },
  switch: {
    ...typography.body,
    color: colors.primary,
    textAlign: 'center',
    marginTop: spacing.lg,
    fontWeight: '600',
  },
});
