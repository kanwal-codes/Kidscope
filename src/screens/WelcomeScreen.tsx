import { Image, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ScreenShell } from '../components/ScreenShell';
import { BrandHeader } from '../components/BrandHeader';
import { PrimaryButton } from '../components/PrimaryButton';
import { colors, radius, spacing, typography } from '../theme';
import { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Welcome'>;

export function WelcomeScreen({ navigation }: Props) {
  return (
    <ScreenShell>
      <BrandHeader subtitle="Explore. Learn. Grow." large />
      <View style={styles.hero}>
        <Image
          source={{
            uri: 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=800',
          }}
          style={styles.heroImage}
        />
        <View style={[styles.chip, styles.chipScience]}>
          <Text style={styles.chipScienceText}>🔬 Science</Text>
        </View>
        <View style={[styles.chip, styles.chipCreativity]}>
          <Text style={styles.chipCreativityText}>✨ Creativity</Text>
        </View>
      </View>
      <Text style={styles.tagline}>
        A safe learning space for curious kids{'\n'}and peace of mind for parents.
      </Text>
      <PrimaryButton
        label="Get Started"
        icon="arrow-forward"
        onPress={() => navigation.navigate('Login')}
        style={styles.cta}
      />
      <PrimaryButton
        label="I already have an account"
        variant="ghost"
        onPress={() => navigation.navigate('Login')}
      />
      <Text style={styles.trust}>Joined by 10k+ parents</Text>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  hero: {
    marginTop: spacing.xl,
    marginBottom: spacing.lg,
    alignItems: 'center',
    position: 'relative',
  },
  heroImage: {
    width: 320,
    height: 320,
    borderRadius: 40,
    borderWidth: 8,
    borderColor: colors.white,
  },
  chip: {
    position: 'absolute',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: radius.full,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  chipScience: {
    top: 16,
    right: 0,
    backgroundColor: colors.successBg,
  },
  chipScienceText: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.success,
  },
  chipCreativity: {
    bottom: 24,
    left: 0,
    backgroundColor: colors.peach,
  },
  chipCreativityText: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.peachTextDark,
  },
  tagline: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: 'center',
    marginBottom: spacing.xl,
    lineHeight: 24,
  },
  cta: {
    marginBottom: spacing.sm,
  },
  trust: {
    ...typography.small,
    color: colors.text,
    opacity: 0.6,
    textAlign: 'center',
    marginTop: spacing.xl,
  },
});
