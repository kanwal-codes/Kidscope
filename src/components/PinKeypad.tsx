import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, typography } from '../theme';

interface PinKeypadProps {
  pin: string;
  onDigit: (digit: string) => void;
  onDelete: () => void;
  maxLength?: number;
}

export function PinKeypad({ pin, onDigit, onDelete, maxLength = 4 }: PinKeypadProps) {
  const digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'clear', '0', 'delete'];

  return (
    <View style={styles.wrap}>
      <View style={styles.dots}>
        {Array.from({ length: maxLength }).map((_, i) => (
          <View
            key={i}
            style={[styles.dot, i < pin.length && styles.dotFilled]}
          />
        ))}
      </View>
      <View style={styles.grid}>
        {digits.map((key) => {
          if (key === 'clear') {
            return (
              <Pressable key={key} style={styles.key} onPress={() => onDelete()}>
                <Text style={styles.keyGhost}>Clear</Text>
              </Pressable>
            );
          }
          if (key === 'delete') {
            return (
              <Pressable key={key} style={styles.key} onPress={onDelete}>
                <Ionicons name="backspace-outline" size={22} color={colors.text} />
              </Pressable>
            );
          }
          return (
            <Pressable
              key={key}
              style={styles.key}
              onPress={() => {
                if (pin.length < maxLength) onDigit(key);
              }}
            >
              <Text style={styles.keyText}>{key}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
  },
  dots: {
    flexDirection: 'row',
    gap: 24,
    marginBottom: 32,
  },
  dot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.border,
  },
  dotFilled: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: 320,
    gap: 16,
    justifyContent: 'center',
  },
  key: {
    width: 96,
    height: 72,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  keyText: {
    ...typography.heading,
    color: colors.text,
  },
  keyGhost: {
    ...typography.caption,
    color: colors.textMuted,
    fontWeight: '600',
  },
});
