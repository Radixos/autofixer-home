import { Pressable, StyleSheet, View } from 'react-native';
import { describeDue } from '../../domain/copy';
import { levelOf, type ItemView } from '../../domain/status';
import { colors, radius, space, status as statusColors, touch } from '../../theme';
import { Text } from '../../ui/Text';

type Props = {
  view: ItemView;
  done: boolean;
  onOpen: () => void;
};

/** One item; a tap opens every way to resolve it. */
export function ItemRow({ view, done, onOpen }: Props) {
  const tone = statusColors[levelOf(view)];
  const due = describeDue(view);

  return (
    <Pressable
      onPress={onOpen}
      accessibilityRole="button"
      accessibilityLabel={`${view.item.title}, ${done ? 'zrobione' : due}`}
      accessibilityHint="Pokazuje, jak to załatwić"
      style={({ pressed }) => [styles.main, pressed && styles.pressed]}
    >
      <View style={[styles.dot, { backgroundColor: done ? statusColors.ok.onLight : tone.onLight }]} />
      <View style={styles.text}>
        <Text variant="bodyStrong">{view.item.title}</Text>
        <Text variant="label" color={done ? statusColors.ok.onLight : tone.onLight}>
          {done ? `Zrobione · następny termin: ${due}` : due}
        </Text>
      </View>
      <Text variant="title" color={colors.inkMuted} accessibilityElementsHidden>
        ›
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  main: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: touch + space.sm,
    paddingVertical: space.sm,
    borderRadius: radius.sm,
  },
  pressed: { opacity: 0.6 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  text: { flex: 1, gap: 2 },
});
