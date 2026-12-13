import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';
import type { Fix } from '../../data';
import { describeDue, formatDays, formatPln, RISK_LABEL } from '../../domain/copy';
import { cheapestOffer, diySaving } from '../../domain/kit';
import { levelOf, type ItemView } from '../../domain/status';
import { colors, motion, radius, size, space, status as statusColors, touch } from '../../theme';
import { Appear } from '../../ui/Appear';
import { partPhotos } from '../../ui/partPhotos';
import { Text } from '../../ui/Text';
import { LifeBar } from './LifeBar';

type Option = { id: string; icon: string; title: string; detail: string; photo?: string; onPress: () => void };

type Props = {
  view: ItemView;
  fix: Fix | undefined;
  /** A short fact about this item, different from the one shown at the last opening. */
  tip: string | undefined;
  done: boolean;
  onFix: () => void;
  onParts: () => void;
  onAsk?: () => void;
  onToggleDone: () => void;
};

/** Every way to resolve one item, in one place: fix it, buy the parts, ask, or mark it done. */
export function ResolveContent({ view, fix, tip, done, onFix, onParts, onAsk, onToggleDone }: Props) {
  const { item } = view;
  const tone = statusColors[done ? 'ok' : levelOf(view)];
  const options: Option[] = [];

  if (fix && item.part && item.costs) {
    options.push({
      id: 'fix',
      icon: '🔧',
      title: 'Napraw sam',
      detail: `Instrukcja krok po kroku · ok. ${fix.minutes} min · oszczędzasz ok. ${formatPln(diySaving(item.costs, item.part))}`,
      photo: item.part.photo,
      onPress: onFix,
    });
  }
  if (item.part) {
    const fastest = Math.min(...item.part.offers.map((o) => o.deliveryDays));
    options.push({
      id: 'parts',
      icon: '📦',
      title: 'Kup części',
      detail: `Od ${formatPln(cheapestOffer(item.part).price)} · pasują do Twojego VIN · najszybsza dostawa: ${formatDays(fastest)}`,
      onPress: onParts,
    });
  }
  if (onAsk) {
    options.push({ id: 'ask', icon: 'AI', title: 'Zapytaj mechanika', detail: 'Odpowiedź na podstawie danych Twojego auta', onPress: onAsk });
  }
  options.push(
    done
      ? { id: 'undo', icon: '↺', title: 'Cofnij „zrobione”', detail: 'Wraca poprzedni termin', onPress: onToggleDone }
      : { id: 'done', icon: '✓', title: 'Już zrobione', detail: 'Zapiszę wykonanie i wyliczę następny termin', onPress: onToggleDone },
  );

  return (
    <View style={styles.stack}>
      <Appear index={0} style={styles.gapXs}>
        <Text variant="title" accessibilityRole="header">
          {item.title}
        </Text>
        <Text variant="label" color={tone.onLight}>
          {done ? 'Zrobione · następny termin: ' : ''}
          {describeDue(view)}
        </Text>
        {!done && (
          <Text variant="label" color={colors.inkMuted}>
            {RISK_LABEL[item.risk]}
          </Text>
        )}
      </Appear>

      <Appear index={1} style={styles.gapMd}>
        <LifeBar view={view} color={tone.onLight} delayMs={motion.staggerMs + motion.enterMs} />
        {tip && (
          <View style={styles.tip}>
            <Text variant="caption" color={colors.accentPressed}>
              DOBRZE WIEDZIEĆ
            </Text>
            <Text variant="body">{tip}</Text>
          </View>
        )}
      </Appear>

      <View style={styles.gapSm}>
        {options.map((option, index) => (
          <Appear key={option.id} index={index + 2}>
            <Pressable
              onPress={option.onPress}
              accessibilityRole="button"
              accessibilityLabel={`${option.title}. ${option.detail}`}
              style={({ pressed }) => [styles.option, pressed && styles.pressed]}
            >
              {option.photo ? (
                <Image source={partPhotos[option.photo]} style={styles.icon} contentFit="cover" accessibilityElementsHidden />
              ) : (
                <View style={[styles.icon, option.id === 'done' && { backgroundColor: statusColors.ok.tint }]}>
                  <Text variant="label">{option.icon}</Text>
                </View>
              )}
              <View style={styles.text}>
                <Text variant="bodyStrong">{option.title}</Text>
                <Text variant="label" color={colors.inkMuted}>
                  {option.detail}
                </Text>
              </View>
              <Text variant="title" color={colors.inkMuted}>
                ›
              </Text>
            </Pressable>
          </Appear>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: space.lg },
  gapXs: { gap: space.xs },
  gapSm: { gap: space.sm },
  gapMd: { gap: space.md },
  tip: { gap: space.xs, backgroundColor: colors.accentTint, borderRadius: radius.card, padding: space.md },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: touch + space.lg,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.line,
  },
  pressed: { backgroundColor: colors.page },
  icon: {
    width: size.iconTile,
    height: size.iconTile,
    borderRadius: radius.sm,
    backgroundColor: colors.accentTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1, gap: 2 },
});
