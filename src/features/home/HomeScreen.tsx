import { useCallback, useRef, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { Easing, FadeIn, FadeOut, LinearTransition } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { findFix, type Item } from '../../data';
import { answerFor, type Question } from '../../domain/mechanic';
import { pickTip } from '../../domain/pickTip';
import type { ItemView } from '../../domain/status';
import { colors, motion, radius, space } from '../../theme';
import { haptic } from '../../ui/haptics';
import { Sheet } from '../../ui/Sheet';
import { Text } from '../../ui/Text';
import { FixContent } from '../sheet/FixContent';
import { MechanicContent } from '../sheet/MechanicContent';
import { PartsContent } from '../sheet/PartsContent';
import { ResolveContent } from '../sheet/ResolveContent';
import { CarMenu } from './CarMenu';
import { CarSwitcher } from './CarSwitcher';
import { ItemRow } from './ItemRow';
import { MechanicCard } from './MechanicCard';
import { StatusHero } from './StatusHero';
import { useGarage } from './useGarage';

/** What the drawer shows. */
type SheetMode =
  | { mode: 'resolve'; itemId: string }
  | { mode: 'fix'; itemId: string; tipIndex: number }
  | { mode: 'parts'; itemId: string; tipIndex: number }
  | { mode: 'mechanic'; question: Question };
/** `key` changes on every opening, so content and its entry animation start fresh. */
type SheetRequest = SheetMode & { key: number };

/** Rows share one parent, so a row marked done slides into the done list instead of jumping. */
const SLIDE = LinearTransition.duration(300).easing(Easing.out(Easing.cubic));
const DONE_AFTER_CLOSE_MS = 250;
const FADE = { entering: FadeIn.duration(motion.reducedMs), exiting: FadeOut.duration(motion.reducedMs) };

export function HomeScreen() {
  const insets = useSafeAreaInsets();
  const garage = useGarage();
  const { car, status } = garage;
  const [request, setRequest] = useState<SheetRequest | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [headerBottom, setHeaderBottom] = useState(0);
  const [cart, setCart] = useState<string[]>([]);
  const openings = useRef(0);
  const lastTip = useRef<Record<string, number>>({});

  const show = (mode: SheetMode) => {
    openings.current += 1;
    setRequest({ ...mode, key: openings.current });
    setSheetOpen(true);
  };
  const closeSheet = useCallback(() => setSheetOpen(false), []);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  /** Close first, then change the list, so the driver sees the row slide into place. */
  const toggleDoneAfterClose = (itemId: string) => {
    closeSheet();
    setTimeout(() => garage.toggleDone(itemId), DONE_AFTER_CLOSE_MS);
  };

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
    <Animated.View key={view.item.id} layout={SLIDE}>
      <ItemRow
        view={view}
        done={garage.isDone(view.item.id)}
        onOpen={() => show({ mode: 'resolve', itemId: view.item.id })}
      />
    </Animated.View>
  );

  return (
    <View style={styles.page}>
      <View
        style={[styles.header, { paddingTop: insets.top + space.sm }]}
        onLayout={(e) => setHeaderBottom(e.nativeEvent.layout.height)}
      >
        <CarSwitcher car={car} open={menuOpen} onPress={() => setMenuOpen(!menuOpen)} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + space.xxl }]}
        keyboardShouldPersistTaps="handled"
      >
        {/* Keyed by car: switching cars fades the whole picture in, so the change is felt, not just read. */}
        <Animated.View key={car.id} entering={FadeIn.duration(motion.enterMs)} style={styles.stack}>
          <StatusHero
            status={status}
            onResolve={() => show({ mode: 'resolve', itemId: status.worst.item.id })}
          />

          <View style={styles.card}>
            <Animated.View layout={SLIDE}>
              <Text variant="title" accessibilityRole="header">
                Najbliższe
              </Text>
            </Animated.View>
            {openItems.length === 0 && (
              <Animated.View key="all-done" layout={SLIDE} {...FADE}>
                <Text variant="body" color={colors.inkMuted}>
                  Nic pilnego. Wszystko zrobione.
                </Text>
              </Animated.View>
            )}
            {openItems.map(renderRow)}
            {doneItems.length > 0 && (
              <Animated.View key="done-heading" layout={SLIDE} {...FADE} style={styles.doneHeading}>
                <Text variant="title" accessibilityRole="header">
                  Zrobione
                </Text>
              </Animated.View>
            )}
            {doneItems.map(renderRow)}
          </View>

          <MechanicCard
            questions={car.mechanic}
            onAsk={(question) => show({ mode: 'mechanic', question })}
            onAskFree={(label) => show({ mode: 'mechanic', question: { label } })}
          />
        </Animated.View>
      </ScrollView>

      <CarMenu
        open={menuOpen}
        top={headerBottom}
        fleet={garage.fleet}
        selectedIndex={garage.carIndex}
        onSelect={(index) => {
          garage.selectCar(index);
          closeMenu();
        }}
        onClose={closeMenu}
      />

      <Sheet open={sheetOpen} onRequestClose={closeSheet} accessibilityLabel="Panel szczegółów">
        {request && <View key={request.key}>{renderSheet(request)}</View>}
      </Sheet>
    </View>
  );

  function renderSheet(r: SheetRequest) {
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
    const view = status.items.find((v) => v.item.id === r.itemId);
    if (!view) return null;
    const { item } = view;
    const fix = findFix(item.fixId);
    if (r.mode === 'resolve') {
      const question = car.mechanic.find((q) => q.itemId === item.id);
      return (
        <ResolveContent
          view={view}
          fix={fix}
          done={garage.isDone(item.id)}
          onFix={() => openFix(item)}
          onParts={() => show({ mode: 'parts', itemId: item.id, tipIndex: lastTip.current[fix?.id ?? ''] ?? 0 })}
          onAsk={question ? () => show({ mode: 'mechanic', question }) : undefined}
          onToggleDone={() => toggleDoneAfterClose(item.id)}
        />
      );
    }
    if (!fix) return null;
    if (r.mode === 'parts' && item.part) {
      const cartKey = `${car.id}:${item.id}`;
      return (
        <PartsContent
          car={car}
          item={item}
          part={item.part}
          remaining={view.remaining}
          inCart={cart.includes(cartKey)}
          onBack={() => show({ mode: 'fix', itemId: item.id, tipIndex: r.tipIndex })}
          onAddToCart={() => {
            if (cart.includes(cartKey)) return;
            haptic('done');
            setCart([...cart, cartKey]);
          }}
        />
      );
    }
    return (
      <FixContent
        item={item}
        fix={fix}
        tipIndex={r.tipIndex}
        onChooseParts={() => show({ mode: 'parts', itemId: item.id, tipIndex: r.tipIndex })}
        onDone={() => (garage.isDone(item.id) ? closeSheet() : toggleDoneAfterClose(item.id))}
      />
    );
  }
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.page },
  header: { paddingHorizontal: space.lg, paddingBottom: space.sm, backgroundColor: colors.page, zIndex: 1 },
  content: { paddingHorizontal: space.lg, paddingTop: space.sm, gap: space.lg },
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
  doneHeading: {
    marginTop: space.md,
    paddingTop: space.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
});
