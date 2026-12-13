import { useCallback, useEffect, useRef, useState } from 'react';
import { Keyboard, KeyboardAvoidingView, ScrollView, StyleSheet, View, type ScrollViewInstance } from 'react-native';
import Animated, { Easing, FadeIn, FadeOut, LinearTransition } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { ItemView } from '../../domain/status';
import { colors, motion, radius, space } from '../../theme';
import { Sheet } from '../../ui/Sheet';
import { Text } from '../../ui/Text';
import { SheetRouter } from '../sheet/SheetRouter';
import { useCart } from '../sheet/useCart';
import { useSheet } from '../sheet/useSheet';
import { CarMenu } from './CarMenu';
import { CarSwitcher } from './CarSwitcher';
import { ItemRow } from './ItemRow';
import { MechanicCard } from './MechanicCard';
import { StatusHero } from './StatusHero';
import { useGarage } from './useGarage';

/** Rows share one parent, so a row marked done slides into the done list instead of jumping. */
const SLIDE = LinearTransition.duration(motion.slideMs).easing(Easing.out(Easing.cubic));
const FADE = { entering: FadeIn.duration(motion.reducedMs), exiting: FadeOut.duration(motion.reducedMs) };

export function HomeScreen() {
  const insets = useSafeAreaInsets();
  const garage = useGarage();
  const { car, status } = garage;
  const sheet = useSheet();
  const cart = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [headerBottom, setHeaderBottom] = useState(0);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const scroll = useRef<ScrollViewInstance>(null);

  // The AI question field is the only input and sits at the end of the page: bring it above the keyboard.
  useEffect(() => {
    const sub = Keyboard.addListener('keyboardDidShow', () => scroll.current?.scrollToEnd({ animated: true }));
    return () => sub.remove();
  }, []);

  const openItems = status.items.filter((v) => !garage.isDone(v.item.id));
  const doneItems = status.items.filter((v) => garage.isDone(v.item.id));
  const renderRow = (view: ItemView) => (
    <Animated.View key={view.item.id} layout={SLIDE}>
      <ItemRow
        view={view}
        done={garage.isDone(view.item.id)}
        onOpen={() => sheet.show({ mode: 'resolve', itemId: view.item.id })}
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

      <KeyboardAvoidingView style={styles.fill} behavior="padding">
        <ScrollView
          ref={scroll}
          contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + space.xxl }]}
          keyboardShouldPersistTaps="handled"
        >
          {/* Keyed by car: switching cars fades the whole picture in, so the change is felt, not just read. */}
          <Animated.View key={car.id} entering={FadeIn.duration(motion.enterMs)} style={styles.stack}>
            <StatusHero
              status={status}
              onResolve={() => sheet.show({ mode: 'resolve', itemId: status.worst.item.id })}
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
              onAsk={(question) => sheet.show({ mode: 'mechanic', question })}
              onAskFree={(label) => sheet.show({ mode: 'mechanic', question: { label } })}
            />
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>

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

      <Sheet open={sheet.open} onRequestClose={sheet.close} accessibilityLabel="Panel szczegółów">
        {sheet.request && (
          <SheetRouter key={sheet.request.key} request={sheet.request} garage={garage} sheet={sheet} cart={cart} />
        )}
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.page },
  fill: { flex: 1 },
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
