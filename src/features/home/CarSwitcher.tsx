import { Pressable, StyleSheet, View } from 'react-native';
import type { Car } from '../../data';
import { groupDigits } from '../../domain/copy';
import { colors, radius, space, touch } from '../../theme';
import { CarGlyph } from '../../ui/CarGlyph';
import { Text } from '../../ui/Text';

type Props = { car: Car; carCount: number; onPress: () => void };

/** The current car; a tap opens the list of all cars. */
export function CarSwitcher({ car, carCount, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${car.make} ${car.model}, ${car.year}, ${groupDigits(car.mileageKm)} km`}
      accessibilityHint={`Otwiera listę Twoich aut (${carCount})`}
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
        <Text variant="label" color={colors.accentPressed}>
          Zmień ▾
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
  switch: { minHeight: touch, justifyContent: 'center' },
});
