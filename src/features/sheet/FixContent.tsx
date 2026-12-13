import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import type { Fix, Item } from '../../data';
import { colors, motion, radius, space, status } from '../../theme';
import { Appear } from '../../ui/Appear';
import { Button } from '../../ui/Button';
import { Text } from '../../ui/Text';
import { DIFFICULTY_LABEL, formatPln } from '../../domain/copy';
import { partPhotos } from '../../ui/partPhotos';
import { priceRange } from '../../domain/kit';
import { CostBars } from './CostBars';

/** One pip per difficulty level. */
const PIPS: readonly Fix['difficulty'][] = [1, 2, 3];

type Props = { item: Item; fix: Fix; tipIndex: number; onChooseParts: () => void; onDone: () => void };

/** "Fix it yourself": can I do it, what do I need, what will it cost, and the part that fits. */
export function FixContent({ item, fix, tipIndex, onChooseParts, onDone }: Props) {
  return (
    <View style={styles.stack}>
      <Appear index={0} style={styles.gapSm}>
        <Text variant="title" accessibilityRole="header">
          {fix.title}
        </Text>
        <View style={styles.meta}>
          <View style={styles.difficulty} accessible accessibilityLabel={`Trudność: ${DIFFICULTY_LABEL[fix.difficulty]}`}>
            {PIPS.map((n) => (
              <View key={n} style={[styles.pip, n <= fix.difficulty && styles.pipOn]} />
            ))}
            <Text variant="label">{DIFFICULTY_LABEL[fix.difficulty]}</Text>
          </View>
          <Text variant="label" color={colors.inkMuted}>
            · ok. {fix.minutes} min
          </Text>
        </View>
        <Text variant="label" color={colors.inkMuted}>
          Narzędzia: {fix.tools.join(', ')}
        </Text>
      </Appear>

      <Appear index={1} style={styles.tip}>
        <Text variant="caption" color={colors.accentPressed}>
          WSKAZÓWKA
        </Text>
        <Text variant="body">{fix.tips[tipIndex]}</Text>
      </Appear>

      {item.part && (
        <Appear index={2} style={styles.part}>
          <Image source={partPhotos[item.part.photo]} style={styles.photo} contentFit="cover" accessibilityLabel={item.part.photoAlt} />
          <View style={styles.partText}>
            <Text variant="bodyStrong">{item.part.name}</Text>
            <Text variant="title">
              {priceRange(item.part).min}–{formatPln(priceRange(item.part).max)}
            </Text>
            <Text variant="label" color={status.ok.onLight}>
              ✓ Pasuje do Twojego auta (VIN)
            </Text>
          </View>
        </Appear>
      )}

      {item.costs && item.part && (
        <Appear index={3}>
          <CostBars costs={item.costs} part={item.part} delayMs={3 * motion.staggerMs + motion.enterMs} />
        </Appear>
      )}

      <Appear index={4} style={styles.gapSm}>
        {item.part && <Button label="Wybierz części" onPress={onChooseParts} />}
        <Button variant="quiet" label="Już zrobione" onPress={onDone} />
      </Appear>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: space.lg },
  gapSm: { gap: space.sm },
  meta: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.xs },
  difficulty: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  pip: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.line },
  pipOn: { backgroundColor: colors.accent },
  tip: { backgroundColor: colors.accentTint, borderRadius: radius.card, padding: space.lg, gap: space.xs },
  part: { flexDirection: 'row', alignItems: 'center', gap: space.lg },
  photo: { width: 104, height: 104, borderRadius: radius.card, backgroundColor: colors.page },
  partText: { flex: 1, gap: space.xs },
});
