import { StyleSheet, Text, View } from 'react-native';
import { isFirebaseConfigured } from '../config/firebase';
import { colors, radius, spacing, typography } from '../theme';

export function DemoModeBanner() {
  if (isFirebaseConfigured) {
    return null;
  }

  return (
    <View style={styles.banner}>
      <Text style={styles.text}>Demo mode — data resets when the app restarts</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: colors.peach,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  text: {
    ...typography.small,
    color: colors.peachTextDark,
    textAlign: 'center',
    fontWeight: '600',
  },
});
