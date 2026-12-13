import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, LinearTransition } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Item, MechanicQuestion } from '../../data';
import { colors, motion, radius, space } from '../../theme';
import { Text } from '../../ui/Text';
import { CarSwitcher } from './CarSwitcher';
import { ItemRow } from './ItemRow';
import { MechanicCard } from './MechanicCard';
import { StatusHero } from './StatusHero';
import { useGarage } from './useGarage';

/** What the drawer shows: a DIY fix for an item, or an answer of the AI mechanic. */
export type SheetRequest =
  | { mode: 'fix'; item: Item }
  | { mode: 'mechanic'; question: MechanicQuestion | { label: string } };

export function HomeScreen() {
  const insets = useSafeAreaInsets();
  const garage = useGarage();
  const { car, status } = garage;
  const [, setSheet] = useState<SheetRequest | null>(null);
  const onOpenFix = (item: Item) => setSheet({ mode: 'fix', item });
  const onAsk = (question: MechanicQuestion) => setSheet({ mode: 'mechanic', question });
  const onAskFree = (label: string) => setSheet({ mode: 'mechanic', question: { label } });

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + space.md, paddingBottom: insets.bottom + space.xxl }]}
      keyboardShouldPersistTaps="handled"
    >
      <CarSwitcher car={car} index={garage.carIndex} count={garage.carCount} onSwitch={garage.switchCar} />

      {/* Keyed by car: switching cars fades the whole picture in, so the change is felt, not just read. */}
      <Animated.View key={car.id} entering={FadeIn.duration(motion.enterMs)} style={styles.stack}>
        <StatusHero
          status={status}
          onFix={() => onOpenFix(status.worst.item)}
          onDone={() => garage.toggleDone(status.worst.item.id)}
        />

        <View style={styles.card}>
          <Text variant="title" accessibilityRole="header">
            Najbliższe
          </Text>
          {status.items.map((view) => (
            <Animated.View key={view.item.id} layout={LinearTransition.springify().damping(20)}>
              <ItemRow
                view={view}
                done={garage.isDone(view.item.id)}
                onOpen={view.item.fixId ? () => onOpenFix(view.item) : undefined}
                onToggleDone={() => garage.toggleDone(view.item.id)}
              />
            </Animated.View>
          ))}
        </View>

        <MechanicCard questions={car.mechanic} onAsk={onAsk} onAskFree={onAskFree} />
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.page },
  content: { paddingHorizontal: space.lg, gap: space.lg },
  stack: { gap: space.lg },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.card,
    paddingHorizontal: space.lg,
    paddingVertical: space.lg,
    gap: space.xs,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
  },
});
