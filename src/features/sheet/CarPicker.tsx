import { Pressable, StyleSheet, View } from 'react-native';
import { groupDigits, summarize } from '../../domain/copy';
import type { FleetEntry } from '../home/useGarage';
import { colors, radius, space, status as statusColors, touch } from '../../theme';
import { Appear } from '../../ui/Appear';
import { CarGlyph } from '../../ui/CarGlyph';
import { Text } from '../../ui/Text';

type Props = { fleet: FleetEntry[]; selectedIndex: number; onSelect: (index: number) => void };

/** Every car with its own status, so the one that needs attention stands out before it is picked. */
export function CarPicker({ fleet, selectedIndex, onSelect }: Props) {
  return (
    <View style={styles.stack}>
      <Appear index={0}>
        <Text variant="title" accessibilityRole="header">
          Twoje auta
        </Text>
      </Appear>
      {fleet.map(({ car, status }, index) => {
        const tone = statusColors[status.level];
        const selected = index === selectedIndex;
        return (
          <Appear key={car.id} index={index + 1}>
            <Pressable
              onPress={() => onSelect(index)}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={`${car.make} ${car.model}, ${summarize(status).headline}`}
              style={({ pressed }) => [styles.row, selected && styles.selected, pressed && styles.pressed]}
            >
              <View style={styles.glyph}>
                <CarGlyph color={colors.accent} size={36} />
              </View>
              <View style={styles.text}>
                <Text variant="bodyStrong">
                  {car.make} {car.model}
                </Text>
                <Text variant="caption" color={colors.inkMuted}>
                  {car.year} · {groupDigits(car.mileageKm)} km
                </Text>
              </View>
              <View style={[styles.status, { backgroundColor: tone.tint }]}>
                <Text variant="caption" color={tone.onLight}>
                  {summarize(status).headline}
                </Text>
              </View>
            </Pressable>
          </Appear>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: space.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: touch + space.lg,
    padding: space.md,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.line,
  },
  selected: { borderColor: colors.accent, backgroundColor: colors.accentTint },
  pressed: { opacity: 0.7 },
  glyph: { width: 48, alignItems: 'center' },
  text: { flex: 1, gap: 2 },
  status: { borderRadius: radius.pill, paddingHorizontal: space.md, paddingVertical: space.xs },
});
