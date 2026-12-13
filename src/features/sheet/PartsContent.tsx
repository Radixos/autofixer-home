import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { Car, Part } from '../../data';
import { describeDelivery, formatDate, formatDays, formatPln } from '../../domain/copy';
import { planKit } from '../../domain/kit';
import type { Remaining } from '../../domain/status';
import { colors, radius, space, status, touch } from '../../theme';
import { Appear } from '../../ui/Appear';
import { Button } from '../../ui/Button';
import { haptic } from '../../ui/haptics';
import { Text } from '../../ui/Text';

type Props = {
  car: Car;
  part: Part;
  remaining: Remaining;
  inCart: boolean;
  onBack: () => void;
  onAddToCart: () => void;
};

/** Step 2 of the fix: pick a distributor offer, check the kit against past orders, see if it arrives in time. */
export function PartsContent({ car, part, remaining, inCart, onBack, onAddToCart }: Props) {
  const [offerId, setOfferId] = useState(part.offers[0].id);
  const [addedBack, setAddedBack] = useState<string[]>([]);
  const plan = planKit(part, car, remaining, offerId, addedBack);

  const toggleLine = (sku: string) => {
    haptic('select');
    setAddedBack(addedBack.includes(sku) ? addedBack.filter((s) => s !== sku) : [...addedBack, sku]);
  };

  return (
    <View style={styles.stack}>
      <Appear index={0} style={styles.header}>
        <Pressable onPress={onBack} accessibilityRole="button" accessibilityLabel="Wróć do instrukcji" style={styles.back}>
          <Text variant="title" color={colors.inkMuted}>
            ‹
          </Text>
        </Pressable>
        <View style={styles.flex}>
          <Text variant="title" accessibilityRole="header">
            Części do wymiany
          </Text>
          <Text variant="label" color={status.ok.onLight}>
            ✓ Wszystkie pasują do {car.make} {car.model} (VIN)
          </Text>
        </View>
      </Appear>

      <Appear index={1} style={styles.gapSm}>
        <Text variant="bodyStrong">{part.name}</Text>
        {part.offers.map((offer) => {
          const selected = offer.id === plan.offer.id;
          return (
            <Pressable
              key={offer.id}
              onPress={() => {
                haptic('select');
                setOfferId(offer.id);
              }}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              accessibilityLabel={`${offer.brand}, ${offer.distributor}, dostawa w ${formatDays(offer.deliveryDays)}, ${formatPln(offer.price)}`}
              style={[styles.offer, selected && styles.offerOn]}
            >
              <View style={[styles.radio, selected && styles.radioOn]} />
              <View style={styles.flex}>
                <Text variant="bodyStrong">{offer.brand}</Text>
                <Text variant="caption" color={colors.inkMuted}>
                  {offer.distributor} · dostawa w {formatDays(offer.deliveryDays)}
                </Text>
              </View>
              <Text variant="bodyStrong">{formatPln(offer.price)}</Text>
            </Pressable>
          );
        })}
      </Appear>

      <Appear index={2} style={styles.gapSm}>
        <Text variant="bodyStrong">Potrzebne do wymiany</Text>
        {plan.lines.map(({ line, owned, included }) => (
          <Pressable
            key={line.sku}
            onPress={owned ? () => toggleLine(line.sku) : undefined}
            disabled={!owned}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: included, disabled: !owned }}
            style={styles.line}
          >
            <View style={[styles.check, included && styles.checkOn]}>
              {included && (
                <Text variant="caption" color={colors.onAccent}>
                  ✓
                </Text>
              )}
            </View>
            <View style={styles.flex}>
              <Text variant="body">
                {line.name}
                {line.qty > 1 ? ` × ${line.qty}` : ''}
              </Text>
              {owned && (
                <Text variant="caption" color={colors.accentPressed}>
                  {included
                    ? `Dodane, choć zamówione ${formatDate(owned.orderDate)}. Dotknij, by usunąć.`
                    : `Zamówione ${formatDate(owned.orderDate)}, więc pominięte. Brakuje? Dotknij, by dodać.`}
                </Text>
              )}
            </View>
            <Text variant="label" color={included ? colors.ink : colors.inkMuted}>
              {formatPln(line.price * line.qty)}
            </Text>
          </Pressable>
        ))}
      </Appear>

      <Appear index={3} style={[styles.delivery, { backgroundColor: plan.arrivesInTime ? status.ok.tint : status.soon.tint }]}>
        <Text variant="label" color={plan.arrivesInTime ? status.ok.onLight : status.soon.onLight} accessibilityLabel={describeDelivery(plan)}>
          {plan.arrivesInTime ? '✓ ' : '! '}
          {describeDelivery(plan)}
        </Text>
      </Appear>

      <Appear index={4}>
        <Button
          label={inCart ? '✓ W koszyku' : `Do koszyka · ${formatPln(plan.total)}`}
          onPress={onAddToCart}
          tone={inCart ? { background: status.ok.tint, text: status.ok.onLight } : undefined}
        />
      </Appear>
    </View>
  );
}


const styles = StyleSheet.create({
  stack: { gap: space.lg },
  gapSm: { gap: space.sm },
  flex: { flex: 1, gap: 2 },
  header: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  back: { width: touch, height: touch, alignItems: 'center', justifyContent: 'center', marginLeft: -space.md },
  offer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: touch + space.sm,
    paddingHorizontal: space.md,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.line,
  },
  offerOn: { borderColor: colors.accent, backgroundColor: colors.accentTint },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: colors.control },
  radioOn: { borderColor: colors.accent, borderWidth: 6 },
  line: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: touch },
  check: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.control,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  delivery: { borderRadius: radius.card, padding: space.md },
});
