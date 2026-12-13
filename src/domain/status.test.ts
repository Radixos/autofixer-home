import type { Car, Item, Risk } from '../data/types';
import { carStatus, markDone, withDone } from './status';

function kmItem(id: string, atKm: number, risk: Risk = 'safety'): Item {
  return { id, title: id, shortTitle: id, risk, due: { unit: 'km', atKm, warnKm: 1500, intervalKm: 40000 } };
}

function dateItem(id: string, on: string, risk: Risk): Item {
  return { id, title: id, shortTitle: id, risk, due: { unit: 'date', on, warnDays: 30, intervalDays: 365 } };
}

function car(items: Item[]): Car {
  return { id: 'c', make: 'M', model: 'X', year: 2015, mileageKm: 100000, kmPerDay: 50, asOf: '2026-12-13', items, mechanic: [], orders: [] };
}

describe('carStatus', () => {
  test.each([
    ['all items far away', [kmItem('pads', 120000), dateItem('oc', '2027-06-01', 'legal')], 'ok'],
    ['one part inside its warning margin', [kmItem('pads', 101200)], 'soon'],
    ['worn brakes past the limit', [kmItem('pads', 99700)], 'stop'],
    ['expired OC, a legal risk', [dateItem('oc', '2026-12-12', 'legal')], 'stop'],
    ['late winter tyres: no law, no danger', [dateItem('tyres', '2026-11-30', 'comfort')], 'soon'],
    ['a deadline due today counts as passed', [dateItem('oc', '2026-12-13', 'legal')], 'stop'],
  ])('%s -> %s', (_, items, level) => {
    expect(carStatus(car(items)).level).toBe(level);
  });

  test('a driving-blocking item outranks one that is further overdue', () => {
    const status = carStatus(car([dateItem('tyres', '2026-01-01', 'comfort'), kmItem('pads', 99900)]));
    expect(status.worst.item.id).toBe('pads');
  });

  test('within the same urgency, the item with the least life left comes first', () => {
    const status = carStatus(car([kmItem('a', 130000), kmItem('b', 110000)]));
    expect(status.items.map((v) => v.item.id)).toEqual(['b', 'a']);
  });
});

describe('markDone', () => {
  test('a km item becomes due one interval from the current mileage', () => {
    const c = car([kmItem('pads', 99700)]);
    expect(markDone(c.items[0], c).due).toMatchObject({ atKm: 140000 });
  });

  test('a date item becomes due one interval from today, even when it was overdue', () => {
    const c = car([dateItem('oc', '2026-12-01', 'legal')]);
    expect(markDone(c.items[0], c).due).toMatchObject({ on: '2027-12-13' });
  });

  test('marking the blocking item done lifts the stop state', () => {
    const c = car([kmItem('pads', 99700), kmItem('oil', 101000, 'comfort')]);
    expect(carStatus(withDone(c, ['pads'])).level).toBe('soon');
    expect(carStatus(withDone(c, ['pads', 'oil'])).level).toBe('ok');
  });
});
