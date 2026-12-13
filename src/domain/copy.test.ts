import type { Car } from '../data/types';
import { describeDelivery, ringValue, describeRemaining, fillAnswer, formatKm, plural, summarize } from './copy';
import { carStatus } from './status';

const NBSP = ' ';

test.each([
  [1, 'dzień'],
  [2, 'dni'],
  [4, 'dni'],
  [5, 'dni'],
  [12, 'dni'],
  [22, 'dni'],
])('plural(%i) uses the right Polish form', (n, form) => {
  expect(plural(n, 'dzień', 'dni', 'dni')).toBe(form);
});

test('plural picks "few" for 22-24 but "many" for 12-14', () => {
  expect(plural(23, 'one', 'few', 'many')).toBe('few');
  expect(plural(13, 'one', 'few', 'many')).toBe('many');
  expect(plural(111, 'one', 'few', 'many')).toBe('many');
});

test('distances above 1 000 km are rounded to 100 km with Polish digit grouping', () => {
  expect(formatKm(1234)).toBe(`1${NBSP}200${NBSP}km`);
  expect(formatKm(-300)).toBe(`300${NBSP}km`);
});

test('remaining phrases cover future, today and past', () => {
  expect(describeRemaining({ unit: 'km', value: -300 })).toBe(`300${NBSP}km po limicie`);
  expect(describeRemaining({ unit: 'days', value: 0 })).toBe('termin mija dziś');
  expect(describeRemaining({ unit: 'days', value: -1 })).toBe(`1${NBSP}dzień po terminie`);
});

const car: Car = {
  id: 'c',
  make: 'M',
  model: 'X',
  year: 2015,
  mileageKm: 100000,
  asOf: '2026-12-13',
  items: [
    {
      id: 'oc',
      title: 'Ubezpieczenie OC',
      shortTitle: 'OC',
      risk: 'legal',
      due: { unit: 'date', on: '2026-12-11', warnDays: 30, intervalDays: 365 },
    },
  ],
  mechanic: [],
  kmPerDay: 50,
  orders: [],
};

test('a legal stop names the item, its date and the legal reason', () => {
  expect(summarize(carStatus(car))).toEqual({
    headline: 'Nie jedź',
    detail: `Ubezpieczenie OC, 2${NBSP}dni po terminie (11 grudnia 2026). Jazda grozi karą.`,
  });
});

test('fillAnswer takes its facts from the live item, and refuses unknown ids', () => {
  const views = carStatus(car).items;
  expect(fillAnswer('OC: {{remaining:oc}}.', car, views)).toBe(`OC: 2${NBSP}dni po terminie (11 grudnia 2026).`);
  expect(() => fillAnswer('{{remaining:nope}}', car, views)).toThrow('unknown item "nope"');
});

test('delivery sentence uses the Polish plural, fits any part name and only suggests a faster offer that exists', () => {
  const plan = { deliveryDate: '2026-12-15', daysOfDriving: 1, arrivesInTime: false, fasterAvailable: true };
  expect(describeDelivery(plan)).toBe(
    `Dostawa 15 grudnia 2026. Może nie zdążyć: zostało ok. 1${NBSP}dzień jazdy. Wybierz szybszą dostawę.`,
  );
  expect(describeDelivery({ ...plan, fasterAvailable: false })).toContain('To najszybsza dostawa');
  expect(describeDelivery({ ...plan, daysOfDriving: 26, arrivesInTime: true })).toBe(
    `Dostawa 15 grudnia 2026. Zdążysz: zostało ok. 26${NBSP}dni normalnej jazdy.`,
  );
  expect(describeDelivery({ ...plan, daysOfDriving: null })).toBe('Dostawa 15 grudnia 2026. Do tego czasu nie jedź: limit już minął.');
});

test('the ring shows a minus once past the limit, so it never reads as distance left', () => {
  expect(ringValue({ unit: 'km', value: -300 })).toBe(`−300${NBSP}km`);
  expect(ringValue({ unit: 'days', value: -3 })).toBe(`−3${NBSP}dni`);
  expect(ringValue({ unit: 'km', value: 1200 })).toBe(`1${NBSP}200${NBSP}km`);
});
