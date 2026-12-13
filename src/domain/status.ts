import type { Car, Item } from '../data/types';

export type ItemState = 'ok' | 'soon' | 'overdue';
export type CarLevel = 'ok' | 'soon' | 'stop';
export type Remaining = { unit: 'km' | 'days'; value: number };

export type ItemView = {
  item: Item;
  remaining: Remaining;
  state: ItemState;
  /** Share of the service interval still left, 0..1. Drives the status ring. */
  lifeLeft: number;
  /** Overdue and dangerous or illegal: the driver should not drive. */
  blocksDriving: boolean;
};

export type CarStatus = {
  level: CarLevel;
  /** The most urgent item: it drives the sentence, the ring and the main button. */
  worst: ItemView;
  /** All items, most urgent first. */
  items: ItemView[];
};

const DAY_MS = 24 * 60 * 60 * 1000;

export function daysBetween(fromIso: string, toIso: string): number {
  return Math.round((Date.parse(toIso) - Date.parse(fromIso)) / DAY_MS);
}

export function addDays(iso: string, days: number): string {
  return new Date(Date.parse(iso) + days * DAY_MS).toISOString().slice(0, 10);
}

export function remainingOf(item: Item, car: Car): Remaining {
  return item.due.unit === 'km'
    ? { unit: 'km', value: item.due.atKm - car.mileageKm }
    : { unit: 'days', value: daysBetween(car.asOf, item.due.on) };
}

export function viewItem(item: Item, car: Car): ItemView {
  const remaining = remainingOf(item, car);
  const warn = item.due.unit === 'km' ? item.due.warnKm : item.due.warnDays;
  const interval = item.due.unit === 'km' ? item.due.intervalKm : item.due.intervalDays;
  const state: ItemState = remaining.value <= 0 ? 'overdue' : remaining.value <= warn ? 'soon' : 'ok';
  return {
    item,
    remaining,
    state,
    lifeLeft: Math.min(1, Math.max(0, remaining.value / interval)),
    blocksDriving: state === 'overdue' && item.risk !== 'comfort',
  };
}

function urgency(view: ItemView): number {
  if (view.blocksDriving) return 3;
  if (view.state === 'overdue') return 2;
  if (view.state === 'soon') return 1;
  return 0;
}

/** Most urgent first; within the same urgency, the item with the least life left. */
function byUrgency(a: ItemView, b: ItemView): number {
  return urgency(b) - urgency(a) || a.lifeLeft - b.lifeLeft;
}

/** The level one item alone would give the car; rows use it for their colour. */
export function levelOf(view: ItemView): CarLevel {
  if (view.blocksDriving) return 'stop';
  return view.state === 'ok' ? 'ok' : 'soon';
}

export function carStatus(car: Car): CarStatus {
  if (car.items.length === 0) throw new Error(`Car ${car.id} has no items`);
  const items = car.items.map((item) => viewItem(item, car)).sort(byUrgency);
  const worst = items[0];
  return { level: levelOf(worst), worst, items };
}

/** "Done" means the job was done today: the next one is due one interval from now. */
export function markDone(item: Item, car: Car): Item {
  const due =
    item.due.unit === 'km'
      ? { ...item.due, atKm: car.mileageKm + item.due.intervalKm }
      : { ...item.due, on: addDays(car.asOf, item.due.intervalDays) };
  return { ...item, due };
}

export function withDone(car: Car, doneIds: readonly string[]): Car {
  return {
    ...car,
    items: car.items.map((item) => (doneIds.includes(item.id) ? markDone(item, car) : item)),
  };
}
