import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, typography } from '../theme';

interface BrandHeaderProps {
  subtitle?: string;
  large?: boolean;
}

export function BrandHeader({ subtitle, large }: BrandHeaderProps) {
  return (
    <View style={styles.wrap}>
      <View style={styles.logoRow}>
        <View style={styles.logo}>
          <Ionicons name="eye" size={large ? 28 : 22} color={colors.white} />
        </View>
        <Text style={[styles.title, large && styles.titleLarge]}>KidScope</Text>
      </View>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logo: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    ...typography.heading,
    color: colors.primary,
  },
  titleLarge: {
    fontSize: 28,
  },
  subtitle: {
    ...typography.subheading,
    fontWeight: '500',
    color: colors.textMuted,
    marginTop: 8,
    textAlign: 'center',
  },
});
