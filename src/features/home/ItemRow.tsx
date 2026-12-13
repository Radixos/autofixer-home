import { Pressable, StyleSheet, View } from 'react-native';
import { describeDue } from '../../domain/copy';
import { levelOf, type ItemView } from '../../domain/status';
import { colors, radius, space, status as statusColors, touch } from '../../theme';
import { Button } from '../../ui/Button';
import { Text } from '../../ui/Text';

type Props = {
  view: ItemView;
  done: boolean;
  onOpen?: () => void;
  onToggleDone: () => void;
};

export function ItemRow({ view, done, onOpen, onToggleDone }: Props) {
  const tone = statusColors[levelOf(view)];
  const due = describeDue(view);

  return (
    <View style={styles.row}>
      <Pressable
        onPress={onOpen}
        disabled={!onOpen}
        accessibilityRole={onOpen ? 'button' : 'text'}
        accessibilityLabel={`${view.item.title}, ${due}`}
        accessibilityHint={onOpen ? 'Otwiera instrukcję naprawy' : undefined}
        style={({ pressed }) => [styles.main, pressed && styles.pressed]}
      >
        <View style={[styles.dot, { backgroundColor: done ? statusColors.ok.onLight : tone.onLight }]} />
        <View style={styles.text}>
          <Text variant="bodyStrong">{view.item.title}</Text>
          <Text variant="label" color={done ? statusColors.ok.onLight : tone.onLight}>
            {done ? `Zrobione · następne ${due}` : due}
          </Text>
        </View>
        {onOpen && (
          <Text variant="title" color={colors.inkMuted} accessibilityElementsHidden>
            ›
          </Text>
        )}
      </Pressable>
      <Button
        variant="quiet"
        label={done ? 'Cofnij' : 'Zrobione'}
        onPress={onToggleDone}
        accessibilityHint={done ? 'Przywraca poprzedni termin' : 'Ustawia kolejny termin od dziś'}
        tone={done ? { background: statusColors.ok.tint, text: statusColors.ok.onLight } : undefined}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingVertical: space.sm,
  },
  main: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: touch,
    borderRadius: radius.sm,
  },
  pressed: { opacity: 0.6 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  text: { flex: 1, gap: 2 },
});
