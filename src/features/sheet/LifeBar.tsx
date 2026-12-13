import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { describeRemaining } from '../../domain/copy';
import type { ItemView } from '../../domain/status';
import { colors, motion, radius, space } from '../../theme';
import { Text } from '../../ui/Text';

type Props = { view: ItemView; color: string; delayMs: number };

/** How much of the service interval is left: a bar that grows in as the drawer content arrives. */
export function LifeBar({ view, color, delayMs }: Props) {
  const grow = useSharedValue(0);
  useEffect(() => {
    grow.set(withDelay(delayMs, withTiming(view.lifeLeft, { duration: motion.barGrowMs, easing: Easing.out(Easing.cubic) })));
  }, [grow, view.lifeLeft, delayMs]);
  const fill = useAnimatedStyle(() => ({ width: `${grow.value * 100}%` }));
  const remaining = describeRemaining(view.remaining);

  return (
    <View style={styles.wrap} accessible accessibilityLabel={`Do terminu zostało ${Math.round(view.lifeLeft * 100)}%: ${remaining}`}>
      <View style={styles.head}>
        <Text variant="label" color={colors.inkMuted}>
          Do terminu zostało
        </Text>
        <Text variant="label">{Math.round(view.lifeLeft * 100)}%</Text>
      </View>
      <View style={styles.track}>
        <Animated.View style={[styles.fill, { backgroundColor: color }, fill]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.xs },
  head: { flexDirection: 'row', justifyContent: 'space-between' },
  track: { height: 10, borderRadius: radius.pill, backgroundColor: colors.page, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: radius.pill },
});
