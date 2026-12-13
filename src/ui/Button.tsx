import type { ReactNode } from 'react';
import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { colors, radius, space, touch } from '../theme';
import { Text } from './Text';

type Variant = 'primary' | 'quiet' | 'chip';

type Props = {
  label: string;
  onPress: () => void;
  variant?: Variant;
  icon?: ReactNode;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
  /** Overrides the variant colours, e.g. for the "done" pill. */
  tone?: { background: string; text: string };
};

const PRESS_SPRING = { damping: 18, stiffness: 400 };

const variants: Record<Variant, { background: string; pressed: string; text: string }> = {
  primary: { background: colors.accent, pressed: colors.accentPressed, text: colors.onAccent },
  quiet: { background: colors.page, pressed: colors.line, text: colors.ink },
  chip: { background: colors.accentTint, pressed: '#FFE4CC', text: colors.ink },
};

/** Pressable with a small spring squeeze, so every tap gives visible feedback. */
export function Button({ label, onPress, variant = 'primary', icon, accessibilityHint, style, tone }: Props) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const look = variants[variant];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      onPress={onPress}
      onPressIn={() => (scale.value = withSpring(0.96, PRESS_SPRING))}
      onPressOut={() => (scale.value = withSpring(1, PRESS_SPRING))}
      style={style}
    >
      {({ pressed }) => (
        <Animated.View
          style={[
            styles.base,
            variant === 'primary' ? styles.primary : styles.compact,
            { backgroundColor: tone?.background ?? (pressed ? look.pressed : look.background) },
            animated,
          ]}
        >
          {icon}
          <Text variant={variant === 'primary' ? 'button' : 'label'} color={tone?.text ?? look.text}>
            {label}
          </Text>
        </Animated.View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: touch,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
    borderRadius: radius.pill,
  },
  primary: { paddingHorizontal: space.xl, paddingVertical: space.md, minHeight: 56 },
  compact: { paddingHorizontal: space.lg, paddingVertical: space.sm },
});
