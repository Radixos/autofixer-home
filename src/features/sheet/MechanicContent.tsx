import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import type { Car } from '../../data';
import { groupDigits } from '../../domain/copy';
import type { MechanicAnswer } from '../../domain/mechanic';
import { colors, motion, radius, space } from '../../theme';
import { Appear } from '../../ui/Appear';
import { Button } from '../../ui/Button';
import { Text } from '../../ui/Text';

type Props = { car: Car; question: string; answer: MechanicAnswer; onShowFix?: () => void };

/** Reveals the answer word by word, as a streamed model reply would arrive. */
function useTyping(text: string): { shown: string; finished: boolean } {
  const reduceMotion = useReducedMotion();
  const words = text.split(' ');
  const [count, setCount] = useState(reduceMotion ? words.length : 0);
  // A new answer (the car data changed while open) starts typing from the beginning.
  const [typedText, setTypedText] = useState(text);
  if (typedText !== text) {
    setTypedText(text);
    setCount(reduceMotion ? words.length : 0);
  }
  useEffect(() => {
    if (count >= words.length) return;
    const timer = setTimeout(() => setCount((c) => c + 1), 1000 / motion.typingWordsPerSecond);
    return () => clearTimeout(timer);
  }, [count, words.length]);
  return { shown: words.slice(0, count).join(' '), finished: count >= words.length };
}

export function MechanicContent({ car, question, answer, onShowFix }: Props) {
  const { shown, finished } = useTyping(answer.text);

  return (
    <View style={styles.stack}>
      <Appear index={0} style={styles.gapXs}>
        <Text variant="title" accessibilityRole="header">
          Mechanik AI
        </Text>
        <Text variant="label" color={colors.inkMuted}>
          Na podstawie: {car.make} {car.model} · {groupDigits(car.mileageKm)} km
        </Text>
      </Appear>

      <Appear index={1} style={styles.question}>
        <Text variant="bodyStrong" color={colors.onNavy}>
          {question}
        </Text>
      </Appear>

      <Appear index={2}>
        <Text variant="body" accessibilityLabel={answer.text} accessibilityLiveRegion={finished ? 'polite' : 'none'}>
          {shown}
          {!finished && <Text color={colors.accent}> ▍</Text>}
        </Text>
      </Appear>

      {finished && (
        <View style={styles.stack}>
          <Appear index={0} style={styles.facts}>
            <Text variant="label" color={colors.inkMuted}>
              Pewność: {answer.confidence}
            </Text>
            {answer.sources.length > 0 && (
              <Text variant="label" color={colors.inkMuted}>
                Źródła: {answer.sources.join(' · ')}
              </Text>
            )}
          </Appear>
          {onShowFix && (
            <Appear index={1}>
              <Button label="Pokaż, jak to naprawić" onPress={onShowFix} />
            </Appear>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: space.lg },
  gapXs: { gap: space.xs },
  question: {
    alignSelf: 'flex-end',
    maxWidth: '85%',
    backgroundColor: colors.navy,
    borderRadius: radius.card,
    borderBottomRightRadius: space.xs,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
  },
  facts: { gap: space.xs, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line, paddingTop: space.md },
});
