import { fillAnswer } from '../domain/copy';
import { carStatus } from '../domain/status';
import { partPhotos } from '../ui/partPhotos';
import { cars, findFix, fixes, tips } from './index';

// The JSON is cast to its types once (index.ts); these checks cover what the cast cannot.
describe.each(cars.map((car) => [car.id, car] as const))('car %s', (_, car) => {
  test('item ids are unique', () => {
    const ids = car.items.map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  test('every item with a DIY guide has a known guide, a part offer and a cost comparison', () => {
    for (const item of car.items.filter((i) => i.fixId)) {
      expect(findFix(item.fixId)).toBeDefined();
      expect(item.part).toBeDefined();
      expect(item.costs).toBeDefined();
      expect(item.part?.offers.length).toBeGreaterThan(0);
    }
  });

  test('every item has at least two tips, so the next opening can show a different one', () => {
    for (const item of car.items) expect(tips[item.id]?.length ?? 0).toBeGreaterThanOrEqual(2);
  });

  test('every part names a bundled photo', () => {
    for (const item of car.items) if (item.part) expect(partPhotos[item.part.photo]).toBeDefined();
  });

  test('every AI answer resolves against this car and links to a real item', () => {
    const views = carStatus(car).items;
    for (const q of car.mechanic) {
      expect(() => fillAnswer(q.answer, car, views)).not.toThrow();
      if (q.itemId) expect(car.items.some((i) => i.id === q.itemId)).toBe(true);
    }
  });
});

test('the demo starts with one car at "soon" and one at "stop"', () => {
  expect(cars.map((car) => carStatus(car).level).sort()).toEqual(['soon', 'stop']);
});

test('every guide has at least two tips, so the next opening can differ', () => {
  for (const fix of fixes) expect(fix.tips.length).toBeGreaterThanOrEqual(2);
});
