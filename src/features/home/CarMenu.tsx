import { useEffect, useState } from 'react';
import { BackHandler, Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { groupDigits, summarize } from '../../domain/copy';
import { colors, motion, radius, space, status as statusColors, touch } from '../../theme';
import { CarGlyph } from '../../ui/CarGlyph';
import { haptic } from '../../ui/haptics';
import { Text } from '../../ui/Text';
import type { FleetEntry } from './useGarage';

type Props = {
  open: boolean;
  /** Distance from the top of the screen to the bottom edge of the car button. */
  top: number;
  fleet: FleetEntry[];
  selectedIndex: number;
  onSelect: (index: number) => void;
  onClose: () => void;
};

/** Drops down from the car button and lists every car with its own status. */
export function CarMenu({ open, top, fleet, selectedIndex, onSelect, onClose }: Props) {
  const reduceMotion = useReducedMotion();
  const [mounted, setMounted] = useState(open);
  if (open && !mounted) setMounted(true);
  const progress = useSharedValue(0);

  useEffect(() => {
    if (open) {
      haptic('sheetOpen');
      progress.set(reduceMotion ? withTiming(1, { duration: motion.reducedMs }) : withSpring(1, motion.sheetOpen));
    } else if (mounted) {
      haptic('sheetClose');
      progress.set(
        withTiming(0, { duration: reduceMotion ? motion.reducedMs : motion.menuCloseMs }, (finished) => {
          if (finished) scheduleOnRN(setMounted, false);
        }),
      );
    }
    // Runs on open changes only; progress is a stable shared value.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => sub.remove();
  }, [open, onClose]);

  const backdrop = useAnimatedStyle(() => ({ opacity: progress.value * motion.menuBackdropOpacity }));
  const panel = useAnimatedStyle(() => ({
    // The panel is fully opaque by two thirds of the way, so text never looks washed out.
    opacity: Math.min(1, progress.value * 1.5),
    transform: [
      { translateY: (1 - progress.value) * -motion.menuDrop },
      { scaleY: motion.menuStartScale + (1 - motion.menuStartScale) * progress.value },
    ],
  }));

  if (!mounted) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents={open ? 'auto' : 'none'}>
      <Animated.View style={[styles.backdrop, { top }, backdrop]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Zamknij listę aut" />
      </Animated.View>
      <Animated.View style={[styles.panel, { top }, panel]} accessibilityViewIsModal>
        {fleet.map(({ car, status }, index) => {
          const tone = statusColors[status.level];
          const selected = index === selectedIndex;
          const { headline } = summarize(status);
          return (
            <Pressable
              key={car.id}
              onPress={() => onSelect(index)}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={`${car.make} ${car.model}, ${headline}`}
              style={({ pressed }) => [styles.row, selected && styles.selected, pressed && styles.pressed]}
            >
              <CarGlyph color={colors.accent} size={36} />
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
                  {headline}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: colors.backdrop },
  panel: {
    position: 'absolute',
    left: space.lg,
    right: space.lg,
    transformOrigin: 'top',
    backgroundColor: colors.card,
    borderRadius: radius.card,
    padding: space.sm,
    gap: space.xs,
    elevation: 12,
    shadowColor: colors.navy,
    shadowOpacity: 0.18,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: touch + space.md,
    paddingHorizontal: space.md,
    borderRadius: radius.sm,
  },
  selected: { backgroundColor: colors.accentTint },
  pressed: { opacity: 0.7 },
  text: { flex: 1, gap: 2 },
  status: { borderRadius: radius.pill, paddingHorizontal: space.md, paddingVertical: space.xs },
});
