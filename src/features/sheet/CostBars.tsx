import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withTiming, Easing } from 'react-native-reanimated';
import type { CostComparison, Part } from '../../data/types';
import { formatPln } from '../../domain/copy';
import { diyCost, diySaving } from '../../domain/kit';
import { colors, motion, radius, space, status } from '../../theme';
import { Text } from '../../ui/Text';

type Props = { costs: CostComparison; part: Part; delayMs: number };

function Bar({ label, value, max, color, delayMs }: { label: string; value: number; max: number; color: string; delayMs: number }) {
  const grow = useSharedValue(0);
  useEffect(() => {
    grow.set(withDelay(delayMs, withTiming(value / max, { duration: motion.barGrowMs, easing: Easing.out(Easing.cubic) })));
  }, [grow, value, max, delayMs]);
  const fill = useAnimatedStyle(() => ({ width: `${grow.value * 100}%` }));

  return (
    <View style={styles.row} accessible accessibilityLabel={`${label}: ${formatPln(value)}`}>
      <Text variant="label" color={colors.inkMuted} style={styles.label}>
        {label}
      </Text>
      <View style={styles.track}>
        <Animated.View style={[styles.fill, { backgroundColor: color }, fill]} />
      </View>
      <Text variant="label" style={styles.value}>
        {formatPln(value)}
      </Text>
    </View>
  );
}

/** What the same job costs at a dealer, at an independent workshop and on your own. */
export function CostBars({ costs, part, delayMs }: Props) {
  const diy = diyCost(part);
  const max = Math.max(costs.dealer, costs.independent, diy);
  const saved = diySaving(costs, part);
  return (
    <View style={styles.wrap}>
      <View style={styles.head}>
        <Text variant="bodyStrong">Ile to kosztuje</Text>
        <Text variant="label" color={status.ok.onLight}>
          Oszczędzasz ok. {formatPln(saved)}
        </Text>
      </View>
      <Bar label="Serwis marki" value={costs.dealer} max={max} color={colors.control} delayMs={delayMs} />
      <Bar label="Warsztat" value={costs.independent} max={max} color={colors.control} delayMs={delayMs + motion.barStaggerMs} />
      <Bar label="Ty (części)" value={diy} max={max} color={colors.accent} delayMs={delayMs + 2 * motion.barStaggerMs} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.sm },
  head: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', gap: space.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  label: { width: '28%' },
  track: { flex: 1, height: 12, borderRadius: radius.pill, backgroundColor: colors.page, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: radius.pill },
  value: { minWidth: 64, textAlign: 'right', fontVariant: ['tabular-nums'] },
});
