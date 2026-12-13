import { Pressable, StyleSheet, View } from 'react-native';
import type { Car } from '../../data';
import { groupDigits } from '../../domain/copy';
import { colors, radius, space, touch } from '../../theme';
import { CarGlyph } from '../../ui/CarGlyph';
import { Text } from '../../ui/Text';

type Props = { car: Car; index: number; count: number; onSwitch: () => void };

export function CarSwitcher({ car, index, count, onSwitch }: Props) {
  return (
    <Pressable
      onPress={onSwitch}
      accessibilityRole="button"
      accessibilityLabel={`${car.make} ${car.model}, ${car.year}, ${groupDigits(car.mileageKm)} km`}
      accessibilityHint="Przełącza na następne auto"
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={styles.glyph}>
        <CarGlyph color={colors.accent} />
      </View>
      <View style={styles.text}>
        <Text variant="title" numberOfLines={1}>
          {car.make} {car.model}
        </Text>
        <Text variant="label" color={colors.inkMuted}>
          {car.year} · {groupDigits(car.mileageKm)} km
        </Text>
      </View>
      <View style={styles.switch}>
        <View style={styles.dots}>
          {Array.from({ length: count }, (_, i) => (
            <View key={i} style={[styles.dot, i === index && styles.dotActive]} />
          ))}
        </View>
        <Text variant="caption" color={colors.inkMuted}>
          Zmień
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: touch + space.lg,
    paddingVertical: space.sm,
    borderRadius: radius.card,
  },
  pressed: { opacity: 0.7 },
  glyph: {
    width: 56,
    height: 56,
    borderRadius: radius.card,
    backgroundColor: colors.accentTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1, gap: 2 },
  switch: { alignItems: 'center', gap: space.xs, minWidth: touch },
  dots: { flexDirection: 'row', gap: 4 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.line },
  dotActive: { backgroundColor: colors.accent, width: 16 },
});
