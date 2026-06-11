import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useKidScope } from '../context/KidScopeContext';
import { AVATARS } from '../data/seedVideos';
import { colors, radius, spacing, typography } from '../theme';
import { RootStackParamList } from '../types';

interface ChildScreenHeaderProps {
  title?: string;
}

export function ChildScreenHeader({ title }: ChildScreenHeaderProps) {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { child } = useKidScope();
  const avatar = AVATARS.find((a) => a.id === child?.avatarId);

  const openParentMode = () => {
    navigation.navigate('PinGate', { targetMode: 'parent' });
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safe}>
      <View style={styles.row}>
        <View style={styles.left}>
          <Text style={styles.brand}>KidScope</Text>
          {title ? <Text style={styles.screenTitle}>{title}</Text> : null}
        </View>
        <View style={styles.right}>
          <View style={styles.pointsBadge}>
            <Ionicons name="star" size={12} color={colors.success} />
            <Text style={styles.pointsText}>{child?.points ?? 0}</Text>
          </View>
          <Text style={styles.avatar}>{avatar?.emoji ?? '🦁'}</Text>
          <Pressable style={styles.parentBtn} onPress={openParentMode} accessibilityLabel="Parent mode">
            <Ionicons name="lock-closed" size={14} color={colors.textOnPrimary} />
            <Text style={styles.parentBtnText}>Parent</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { backgroundColor: colors.background },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
  },
  left: { flex: 1 },
  brand: { ...typography.subheading, color: colors.primary },
  screenTitle: { ...typography.caption, color: colors.textMuted, marginTop: 2 },
  right: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  pointsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.successBg,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  pointsText: { ...typography.small, fontWeight: '700', color: colors.success },
  avatar: { fontSize: 28 },
  parentBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.parentLock,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: radius.full,
  },
  parentBtnText: {
    ...typography.small,
    fontWeight: '700',
    color: colors.textOnPrimary,
  },
});
