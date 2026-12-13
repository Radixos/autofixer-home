import { useCallback, useRef, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { findFix, type Item } from '../../data';
import { answerFor, type Question } from '../../domain/mechanic';
import { pickTip } from '../../domain/pickTip';
import type { ItemView } from '../../domain/status';
import { colors, motion, radius, space } from '../../theme';
import { Sheet } from '../../ui/Sheet';
import { Text } from '../../ui/Text';
import { CarPicker } from '../sheet/CarPicker';
import { FixContent } from '../sheet/FixContent';
import { MechanicContent } from '../sheet/MechanicContent';
import { CarSwitcher } from './CarSwitcher';
import { ItemRow } from './ItemRow';
import { MechanicCard } from './MechanicCard';
import { StatusHero } from './StatusHero';
import { useGarage } from './useGarage';

/** What the drawer shows. */
type SheetMode =
  | { mode: 'fix'; itemId: string; tipIndex: number }
  | { mode: 'mechanic'; question: Question }
  | { mode: 'cars' };
/** `key` changes on every opening, so content and its entry animation start fresh. */
type SheetRequest = SheetMode & { key: number };

const ROW_FADE = { entering: FadeIn.duration(motion.reducedMs), exiting: FadeOut.duration(motion.reducedMs) };

export function HomeScreen() {
  const insets = useSafeAreaInsets();
  const garage = useGarage();
  const { car, status } = garage;
  const [request, setRequest] = useState<SheetRequest | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const openings = useRef(0);
  const lastTip = useRef<Record<string, number>>({});

  const show = (mode: SheetMode) => {
    openings.current += 1;
    setRequest({ ...mode, key: openings.current });
    setSheetOpen(true);
  };
  const closeSheet = useCallback(() => setSheetOpen(false), []);

  const openFix = (item: Item) => {
    const fix = findFix(item.fixId);
    if (!fix) return;
    const tipIndex = pickTip(fix.tips.length, lastTip.current[fix.id]);
    lastTip.current[fix.id] = tipIndex;
    show({ mode: 'fix', itemId: item.id, tipIndex });
  };

  const openItems = status.items.filter((v) => !garage.isDone(v.item.id));
  const doneItems = status.items.filter((v) => garage.isDone(v.item.id));
  const renderRow = (view: ItemView) => (
    <Animated.View key={view.item.id} {...ROW_FADE}>
      <ItemRow
        view={view}
        done={garage.isDone(view.item.id)}
        onOpen={view.item.fixId ? () => openFix(view.item) : undefined}
        onToggleDone={() => garage.toggleDone(view.item.id)}
      />
    </Animated.View>
  );

  return (
    <View style={styles.page}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + space.md, paddingBottom: insets.bottom + space.xxl }]}
        keyboardShouldPersistTaps="handled"
      >
        <CarSwitcher car={car} carCount={garage.fleet.length} onPress={() => show({ mode: 'cars' })} />

        {/* Keyed by car: switching cars fades the whole picture in, so the change is felt, not just read. */}
        <Animated.View key={car.id} entering={FadeIn.duration(motion.enterMs)} style={styles.stack}>
          <StatusHero
            status={status}
            onFix={() => openFix(status.worst.item)}
            onDone={() => garage.toggleDone(status.worst.item.id)}
          />

          <View style={styles.card}>
            <Text variant="title" accessibilityRole="header">
              Najbliższe
            </Text>
            {openItems.length > 0 ? (
              openItems.map(renderRow)
            ) : (
              <Text variant="body" color={colors.inkMuted}>
                Nic pilnego. Wszystko zrobione.
              </Text>
            )}
          </View>

          {doneItems.length > 0 && (
            <Animated.View style={styles.card} {...ROW_FADE}>
              <Text variant="title" accessibilityRole="header">
                Zrobione
              </Text>
              {doneItems.map(renderRow)}
            </Animated.View>
          )}

          <MechanicCard
            questions={car.mechanic}
            onAsk={(question) => show({ mode: 'mechanic', question })}
            onAskFree={(label) => show({ mode: 'mechanic', question: { label } })}
          />
        </Animated.View>
      </ScrollView>

      <Sheet open={sheetOpen} onRequestClose={closeSheet} accessibilityLabel="Panel szczegółów">
        {request && <View key={request.key}>{renderSheet(request)}</View>}
      </Sheet>
    </View>
  );

  function renderSheet(r: SheetRequest) {
    if (r.mode === 'cars') {
      return (
        <CarPicker
          fleet={garage.fleet}
          selectedIndex={garage.carIndex}
          onSelect={(index) => {
            garage.selectCar(index);
            closeSheet();
          }}
        />
      );
    }
    if (r.mode === 'mechanic') {
      const answer = answerFor(r.question, car, status.items);
      const target = car.items.find((i) => i.id === answer.itemId && i.fixId);
      return (
        <MechanicContent
          car={car}
          question={r.question.label}
          answer={answer}
          onShowFix={target ? () => openFix(target) : undefined}
        />
      );
    }
    const item = car.items.find((i) => i.id === r.itemId);
    const fix = findFix(item?.fixId);
    if (!item || !fix) return null;
    return (
      <FixContent
        item={item}
        fix={fix}
        tipIndex={r.tipIndex}
        onDone={() => {
          if (!garage.isDone(item.id)) garage.toggleDone(item.id);
          closeSheet();
        }}
      />
    );
  }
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
