import { useEffect, useState, type ReactNode } from 'react';
import { BackHandler, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';
import { colors, motion, radius, space } from '../theme';
import { haptic } from './haptics';

type Props = {
  open: boolean;
  /** Asked when the user closes by swipe, backdrop tap or the back button. */
  onRequestClose: () => void;
  accessibilityLabel: string;
  children: ReactNode;
};

/**
 * Bottom drawer. All motion runs on the UI thread: the panel follows the finger,
 * springs open, and closes by distance or flick speed. A new open during a close
 * simply retargets the same value, so fast repeated taps never jump.
 */
export function Sheet({ open, onRequestClose, accessibilityLabel, children }: Props) {
  const { height: screenHeight } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const [mounted, setMounted] = useState(open);
  if (open && !mounted) setMounted(true);
  const panelHeight = useSharedValue(screenHeight);
  const offset = useSharedValue(screenHeight);
  const pastThreshold = useSharedValue(false);

  const animateTo = (target: number, closing: boolean, velocity = 0) => {
    'worklet';
    const done = (finished?: boolean) => {
      'worklet';
      if (closing && finished) scheduleOnRN(setMounted, false);
    };
    if (reduceMotion) {
      offset.set(withTiming(target, { duration: motion.reducedMs }, done));
    } else {
      offset.set(withSpring(target, { ...(closing ? motion.sheetClose : motion.sheetOpen), velocity }, done));
    }
  };

  useEffect(() => {
    if (open) {
      haptic('sheetOpen');
      animateTo(0, false);
    } else if (mounted) {
      haptic('sheetClose');
      animateTo(panelHeight.value, true);
    }
    // animateTo only reads shared values; re-running on its identity would restart the animation.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      onRequestClose();
      return true;
    });
    return () => sub.remove();
  }, [open, onRequestClose]);

  const pan = usePanGesture({
    activeOffsetY: [-motion.dragStartPx, motion.dragStartPx],
    onUpdate: (e) => {
      'worklet';
      // Dragging up meets growing resistance; dragging down follows the finger 1:1.
      offset.set(e.translationY < 0 ? -Math.sqrt(-e.translationY) * motion.dragResistance : e.translationY);
      const past = e.translationY > panelHeight.value * motion.closeDistance;
      if (past !== pastThreshold.value) {
        pastThreshold.set(past);
        if (past) scheduleOnRN(haptic, 'sheetDetent');
      }
    },
    onDeactivate: (e) => {
      'worklet';
      pastThreshold.set(false);
      const shouldClose =
        e.translationY > panelHeight.value * motion.closeDistance || e.velocityY > motion.closeVelocity;
      if (shouldClose) scheduleOnRN(onRequestClose);
      else animateTo(0, false, e.velocityY);
    },
  });

  const panelStyle = useAnimatedStyle(() => ({ transform: [{ translateY: offset.value }] }));
  const backdropStyle = useAnimatedStyle(() => ({
    opacity: interpolate(offset.value, [0, panelHeight.value], [motion.backdropOpacity, 0], 'clamp'),
  }));

  if (!mounted) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents={open ? 'auto' : 'none'}>
      <Animated.View style={[styles.backdrop, backdropStyle]}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onRequestClose}
          accessibilityRole="button"
          accessibilityLabel="Zamknij panel"
        />
      </Animated.View>
      <GestureDetector gesture={pan}>
        <Animated.View
          accessibilityViewIsModal
          accessibilityLabel={accessibilityLabel}
          onLayout={(e) => panelHeight.set(e.nativeEvent.layout.height)}
          style={[
            styles.panel,
            { maxHeight: screenHeight - insets.top - space.xl, paddingBottom: insets.bottom + space.lg },
            panelStyle,
          ]}
        >
          <View style={styles.grabber} />
          {children}
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

/** The panel overshoots a little when it springs open; this much extra panel below the screen hides the gap. */
const OVERSHOOT_PAD = 40;

const styles = StyleSheet.create({
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: colors.backdrop },
  panel: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.card,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    paddingHorizontal: space.xl,
    paddingTop: space.md,
    marginBottom: -OVERSHOOT_PAD,
    borderBottomWidth: OVERSHOOT_PAD,
    borderBottomColor: colors.card,
  },
  grabber: {
    alignSelf: 'center',
    width: 40,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.line,
    marginBottom: space.lg,
  },
});
