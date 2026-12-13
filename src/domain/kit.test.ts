import type { Car, Part } from '../data/types';
import { diyCost, planKit, priceRange } from './kit';

const part: Part = {
  name: 'Klocki',
  photo: 'brake-pads',
  photoAlt: 'Klocki',
  offers: [
    { id: 'cheap', distributor: 'A', brand: 'X', price: 100, deliveryDays: 3 },
    { id: 'fast', distributor: 'B', brand: 'Y', price: 130, deliveryDays: 1 },
  ],
  kit: [
    { sku: 'grease', name: 'Smar', qty: 1, price: 20 },
    { sku: 'bolts', name: 'Śruby', qty: 2, price: 10 },
  ],
};

const car: Car = {
  id: 'c', make: 'M', model: 'X', year: 2015, mileageKm: 100000, kmPerDay: 50, asOf: '2026-12-13',
  items: [], mechanic: [],
  orders: [
    { date: '2026-03-01', lines: [{ sku: 'grease', name: 'Smar', qty: 1 }, { sku: 'bolts', name: 'Śruby', qty: 1 }] },
  ],
};

const km = (value: number) => ({ unit: 'km' as const, value });

test('DIY cost is the cheapest part plus the full kit; the range spans the offers', () => {
  expect(diyCost(part)).toBe(100 + 20 + 2 * 10);
  expect(priceRange(part)).toEqual({ min: 100, max: 130 });
});

test('a line fully covered by past orders is left out until the driver adds it back', () => {
  const plan = planKit(part, car, km(1000), 'cheap', []);
  expect(plan.lines.map((l) => [l.line.sku, l.included])).toEqual([['grease', false], ['bolts', true]]);
  expect(plan.total).toBe(100 + 20);
  expect(planKit(part, car, km(1000), 'cheap', ['grease']).total).toBe(100 + 20 + 20);
});

test('a partly covered line (1 of 2 bolts) is not treated as owned', () => {
  expect(planKit(part, car, km(1000), 'cheap', []).lines[1].owned).toBeUndefined();
});

test('delivery is judged against days of normal driving left', () => {
  // 120 km at 50 km/day = 2 days: the 3-day offer is late, the 1-day offer is in time.
  expect(planKit(part, car, km(120), 'cheap', []).arrivesInTime).toBe(false);
  expect(planKit(part, car, km(120), 'fast', [])).toMatchObject({ arrivesInTime: true, deliveryDate: '2026-12-14' });
  expect(planKit(part, car, km(-300), 'fast', [])).toMatchObject({ daysOfDriving: null, arrivesInTime: false });
});
