import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedProps, useSharedValue, withSpring } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';
import { colors, motion, size as sizes } from '../theme';
import { Text } from './Text';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

type Props = {
  /** 0..1, share of the service interval left. */
  progress: number;
  color: string;
  value: string;
  /** What a screen reader says instead of the short value, e.g. "300 km po limicie". */
  spoken: string;
  caption: string;
  size?: number;
};

const STROKE = 10;
/** A sliver stays visible at 0, so an empty ring still reads as a gauge. */
const MIN_ARC = 0.02;

/** A gauge of how much life the most urgent item has left. Springs to each new value. */
export function StatusRing({ progress, color, value, spoken, caption, size = sizes.ring }: Props) {
  const r = (size - STROKE) / 2;
  const circumference = 2 * Math.PI * r;
  const shown = useSharedValue(0);

  useEffect(() => {
    shown.set(withSpring(Math.max(progress, MIN_ARC), motion.ringSpring));
  }, [progress, shown]);

  const arc = useAnimatedProps(() => ({ strokeDashoffset: circumference * (1 - shown.value) }));

  return (
    <View
      style={{ width: size, height: size }}
      accessible
      accessibilityLabel={`${caption}: ${spoken}`}
    >
      <Svg width={size} height={size} style={styles.rotate}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={colors.navyRaised} strokeWidth={STROKE} fill="none" />
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={circumference}
          animatedProps={arc}
          fill="none"
        />
      </Svg>
      <View style={styles.center}>
        <Text variant="number" color={colors.onNavy} numberOfLines={1} adjustsFontSizeToFit>
          {value}
        </Text>
        <Text variant="caption" color={colors.onNavyMuted} numberOfLines={1} adjustsFontSizeToFit>
          {caption}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  rotate: { transform: [{ rotate: '-90deg' }] },
  center: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18 },
});
