import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { motion } from '../theme';

/** Fades a block in and lifts it slightly, `index` steps after the first. Skipped under reduced motion. */
export function Appear({ index, children, style }: { index: number; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <Animated.View
      style={style}
      entering={FadeInDown.delay(index * motion.staggerMs)
        .duration(motion.enterMs)
        .withInitialValues({ transform: [{ translateY: motion.enterRise }] })}
    >
      {children}
    </Animated.View>
  );
}
