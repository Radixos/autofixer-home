import type { Car, CostComparison, KitLine, Offer, Part } from '../data/types';
import { addDays, type Remaining } from './status';

export type PlannedLine = {
  line: KitLine;
  /** Set when past orders already cover this line. */
  owned?: { orderDate: string; qty: number };
  /** Owned lines start excluded; the driver confirms they still have them, or adds them back. */
  included: boolean;
};

export type KitPlan = {
  offer: Offer;
  lines: PlannedLine[];
  total: number;
  deliveryDate: string;
  /** Days of normal driving left before the part is due; null when it is already overdue. */
  daysOfDriving: number | null;
  arrivesInTime: boolean;
  /** Another offer would arrive sooner. */
  fasterAvailable: boolean;
};

/** Units of a sku bought in past orders, with the latest order date. */
function ownedOf(car: Car, sku: string): { orderDate: string; qty: number } | undefined {
  const hits = car.orders.flatMap((o) => o.lines.filter((l) => l.sku === sku).map((l) => ({ date: o.date, qty: l.qty })));
  if (hits.length === 0) return undefined;
  return {
    qty: hits.reduce((sum, h) => sum + h.qty, 0),
    orderDate: hits.map((h) => h.date).sort()[hits.length - 1],
  };
}

export function cheapestOffer(part: Part): Offer {
  return part.offers.reduce((best, o) => (o.price < best.price ? o : best));
}

export function priceRange(part: Part): { min: number; max: number } {
  const prices = part.offers.map((o) => o.price);
  return { min: Math.min(...prices), max: Math.max(...prices) };
}

/** Doing it yourself: the cheapest fitting part plus the whole kit, before any owned items. */
export function diyCost(part: Part): number {
  return cheapestOffer(part).price + part.kit.reduce((sum, l) => sum + l.price * l.qty, 0);
}

/** What doing it yourself saves against an independent workshop. */
export function diySaving(costs: CostComparison, part: Part): number {
  return costs.independent - diyCost(part);
}

export function planKit(
  part: Part,
  car: Car,
  remaining: Remaining,
  offerId: string,
  addedBack: readonly string[],
): KitPlan {
  const offer = part.offers.find((o) => o.id === offerId) ?? cheapestOffer(part);
  const lines = part.kit.map((line): PlannedLine => {
    const found = ownedOf(car, line.sku);
    const owned = found && found.qty >= line.qty ? found : undefined;
    return { line, owned, included: !owned || addedBack.includes(line.sku) };
  });
  const total = offer.price + lines.filter((l) => l.included).reduce((sum, l) => sum + l.line.price * l.line.qty, 0);
  const daysOfDriving =
    remaining.value <= 0 ? null : remaining.unit === 'days' ? remaining.value : Math.floor(remaining.value / car.kmPerDay);
  return {
    offer,
    lines,
    total,
    deliveryDate: addDays(car.asOf, offer.deliveryDays),
    daysOfDriving,
    arrivesInTime: daysOfDriving !== null && offer.deliveryDays < daysOfDriving,
    fasterAvailable: part.offers.some((o) => o.deliveryDays < offer.deliveryDays),
  };
}
