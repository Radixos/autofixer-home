import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { ringValue, summarize } from '../../domain/copy';
import type { CarStatus } from '../../domain/status';
import { colors, motion, radius, space, status as statusColors } from '../../theme';
import { Button } from '../../ui/Button';
import { StatusRing } from '../../ui/StatusRing';
import { Text } from '../../ui/Text';

type Props = {
  status: CarStatus;
  onFix: () => void;
  onDone: () => void;
};

const ICON = { ok: '✓', soon: '!', stop: '✕' } as const;

/** Answers "is my car OK, and what do I do next?" in one block. */
export function StatusHero({ status, onFix, onDone }: Props) {
  const { headline, detail } = summarize(status);
  const tone = statusColors[status.level];
  const { worst } = status;
  const canFix = worst.item.fixId !== undefined;

  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <StatusRing
          progress={worst.lifeLeft}
          color={tone.onNavy}
          value={ringValue(worst.remaining)}
          caption={worst.item.shortTitle}
        />
        {/* Keyed by the sentence, so a new state fades in instead of jumping. */}
        <Animated.View key={headline + detail} entering={FadeIn.duration(motion.enterMs)} style={styles.words}>
          <View style={[styles.pill, { backgroundColor: tone.onNavy }]}>
            <Text variant="label" color={colors.navy}>
              {ICON[status.level]}
            </Text>
          </View>
          <Text variant="display" color={colors.onNavy} accessibilityRole="header">
            {headline}
          </Text>
          <Text variant="body" color={colors.onNavyMuted}>
            {detail}
          </Text>
        </Animated.View>
      </View>
      {status.level !== 'ok' &&
        (canFix ? (
          <Button label="Napraw sam" onPress={onFix} accessibilityHint="Otwiera instrukcję i pasującą część" />
        ) : (
          <Button label="Oznacz jako zrobione" onPress={onDone} />
        ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.navy,
    borderRadius: radius.hero,
    padding: space.xl,
    gap: space.xl,
  },
  top: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.lg },
  words: { flex: 1, minWidth: 160, gap: space.sm },
  pill: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
