import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withTiming, Easing } from 'react-native-reanimated';
import type { CostComparison } from '../../data/types';
import { groupDigits } from '../../domain/copy';
import { colors, radius, space, status } from '../../theme';
import { Text } from '../../ui/Text';

type Props = { costs: CostComparison; delayMs: number };

function Bar({ label, value, max, color, delayMs }: { label: string; value: number; max: number; color: string; delayMs: number }) {
  const grow = useSharedValue(0);
  useEffect(() => {
    grow.value = withDelay(delayMs, withTiming(value / max, { duration: 520, easing: Easing.out(Easing.cubic) }));
  }, [grow, value, max, delayMs]);
  const fill = useAnimatedStyle(() => ({ width: `${grow.value * 100}%` }));

  return (
    <View style={styles.row} accessible accessibilityLabel={`${label}: ${value} zł`}>
      <Text variant="label" color={colors.inkMuted} style={styles.label} numberOfLines={1}>
        {label}
      </Text>
      <View style={styles.track}>
        <Animated.View style={[styles.fill, { backgroundColor: color }, fill]} />
      </View>
      <Text variant="label" style={styles.value}>
        {groupDigits(value)} zł
      </Text>
    </View>
  );
}

/** What the same job costs at a dealer, at an independent workshop and on your own. */
export function CostBars({ costs, delayMs }: Props) {
  const max = Math.max(costs.dealer, costs.independent, costs.diy);
  const saved = costs.independent - costs.diy;
  return (
    <View style={styles.wrap}>
      <View style={styles.head}>
        <Text variant="bodyStrong">Ile to kosztuje</Text>
        <Text variant="label" color={status.ok.onLight}>
          Oszczędzasz ok. {groupDigits(saved)} zł
        </Text>
      </View>
      <Bar label="ASO" value={costs.dealer} max={max} color={colors.line} delayMs={delayMs} />
      <Bar label="Warsztat" value={costs.independent} max={max} color={colors.line} delayMs={delayMs + 80} />
      <Bar label="Ty" value={costs.diy} max={max} color={colors.accent} delayMs={delayMs + 160} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.sm },
  head: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', gap: space.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  label: { width: 72 },
  track: { flex: 1, height: 12, borderRadius: radius.pill, backgroundColor: colors.page, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: radius.pill },
  value: { minWidth: 64, textAlign: 'right', fontVariant: ['tabular-nums'] },
});
