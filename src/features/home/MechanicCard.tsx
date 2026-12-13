import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import type { MechanicQuestion } from '../../data';
import { colors, radius, space, touch, type as typeScale } from '../../theme';
import { Button } from '../../ui/Button';
import { Text } from '../../ui/Text';

type Props = {
  questions: MechanicQuestion[];
  onAsk: (question: MechanicQuestion) => void;
  onAskFree: (text: string) => void;
};

/** Entry point of the AI layer: suggested questions from this car's data, or free text. */
export function MechanicCard({ questions, onAsk, onAskFree }: Props) {
  const [text, setText] = useState('');
  const send = () => {
    const question = text.trim();
    if (!question) return;
    onAskFree(question);
    setText('');
  };

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.badge}>
          <Text variant="label" color={colors.onAccent}>
            AI
          </Text>
        </View>
        <View style={styles.headerText}>
          <Text variant="title">Zapytaj mechanika</Text>
          <Text variant="label" color={colors.inkMuted}>
            Zna Twoje auto i jego historię
          </Text>
        </View>
      </View>
      <View style={styles.chips}>
        {questions.map((q) => (
          <Button key={q.id} variant="chip" label={q.label} onPress={() => onAsk(q)} />
        ))}
      </View>
      <View style={styles.inputRow}>
        <TextInput
          value={text}
          onChangeText={setText}
          onSubmitEditing={send}
          placeholder="Opisz objaw, np. stuka z przodu"
          placeholderTextColor={colors.inkMuted}
          returnKeyType="send"
          accessibilityLabel="Pytanie do mechanika"
          style={styles.input}
        />
        <Pressable
          onPress={send}
          disabled={!text.trim()}
          accessibilityRole="button"
          accessibilityLabel="Wyślij pytanie"
          style={({ pressed }) => [styles.send, !text.trim() && styles.sendOff, pressed && styles.sendPressed]}
        >
          <Text variant="title" color={colors.onAccent}>
            ↑
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.card,
    padding: space.lg,
    gap: space.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  badge: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: { flex: 1, gap: 2 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  input: {
    ...typeScale.body,
    flex: 1,
    minHeight: touch,
    paddingHorizontal: space.lg,
    borderRadius: radius.pill,
    backgroundColor: colors.page,
    color: colors.ink,
  },
  send: {
    width: touch,
    height: touch,
    borderRadius: touch / 2,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendOff: { backgroundColor: colors.line },
  sendPressed: { backgroundColor: colors.accentPressed },
});
