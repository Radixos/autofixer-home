import { useEffect, useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { GestureDetector, usePanGesture, type PanGestureActiveEvent } from 'react-native-gesture-handler';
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
import { colors, motion, radius, space, touch } from '../theme';
import { Text } from './Text';
import { haptic } from './haptics';
import { useBackClose } from './useBackClose';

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
 * Content taller than the screen (large system fonts) scrolls; then only the top bar drags the panel,
 * so scrolling and closing never fight over the same finger.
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
  /** Finger speed of a flick that closed the panel, so the close spring continues it. */
  const releaseVelocity = useSharedValue(0);
  const [viewportHeight, setViewportHeight] = useState(0);
  const [contentHeight, setContentHeight] = useState(0);
  const overflows = contentHeight > viewportHeight + 1;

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
      animateTo(panelHeight.value, true, releaseVelocity.value);
      releaseVelocity.set(0);
    }
    // animateTo only reads shared values; re-running on its identity would restart the animation.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useBackClose(open, onRequestClose);

  const onUpdate = (e: PanGestureActiveEvent) => {
    'worklet';
    // Dragging up meets growing resistance; dragging down follows the finger 1:1.
    offset.set(e.translationY < 0 ? -Math.sqrt(-e.translationY) * motion.dragResistance : e.translationY);
    const past = e.translationY > panelHeight.value * motion.closeDistance;
    if (past !== pastThreshold.value) {
      pastThreshold.set(past);
      if (past) scheduleOnRN(haptic, 'sheetDetent');
    }
  };
  const onDeactivate = (e: PanGestureActiveEvent) => {
    'worklet';
    pastThreshold.set(false);
    const shouldClose =
      e.translationY > panelHeight.value * motion.closeDistance || e.velocityY > motion.closeVelocity;
    if (shouldClose) {
      releaseVelocity.set(Math.max(0, e.velocityY));
      scheduleOnRN(onRequestClose);
    } else animateTo(0, false, e.velocityY);
  };
  const dragStart: [number, number] = [-motion.dragStartPx, motion.dragStartPx];
  const panPanel = usePanGesture({ enabled: !overflows, activeOffsetY: dragStart, onUpdate, onDeactivate });
  // Only one of the two is live at a time, so a drag never runs the handlers twice.
  const panTopBar = usePanGesture({ enabled: overflows, activeOffsetY: dragStart, onUpdate, onDeactivate });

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
          // The visible × is the screen-reader way to close; the backdrop would be a second stop for the same action.
          accessibilityElementsHidden
          importantForAccessibility="no"
        />
      </Animated.View>
      <GestureDetector gesture={panPanel}>
        <Animated.View
          accessibilityViewIsModal
          accessibilityLabel={accessibilityLabel}
          onLayout={(e) => panelHeight.set(e.nativeEvent.layout.height)}
          style={[
            styles.panel,
            { maxHeight: screenHeight - insets.top - space.xl },
            panelStyle,
          ]}
        >
          <GestureDetector gesture={panTopBar}>
            <View style={styles.topBar}>
              <View style={styles.grabber} />
              <Pressable
                onPress={onRequestClose}
                accessibilityRole="button"
                accessibilityLabel="Zamknij"
                hitSlop={space.sm}
                style={styles.close}
              >
                <Text variant="title" color={colors.inkMuted}>
                  ×
                </Text>
              </Pressable>
            </View>
          </GestureDetector>
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={{ paddingBottom: insets.bottom + space.lg }}
            scrollEnabled={overflows}
            showsVerticalScrollIndicator={overflows}
            onLayout={(e) => setViewportHeight(e.nativeEvent.layout.height)}
            onContentSizeChange={(_, h) => setContentHeight(h)}
          >
            {children}
          </ScrollView>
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
    marginBottom: -OVERSHOOT_PAD,
    borderBottomWidth: OVERSHOOT_PAD,
    borderBottomColor: colors.card,
  },
  topBar: { minHeight: touch, justifyContent: 'center', alignItems: 'center' },
  close: { position: 'absolute', right: -space.md, top: 0, width: touch, height: touch, alignItems: 'center', justifyContent: 'center' },
  scroll: { flexGrow: 0, flexShrink: 1 },
  grabber: {
    width: 40,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.control,
  },
});
