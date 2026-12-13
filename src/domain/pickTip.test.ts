import { pickTip } from './pickTip';

test('never repeats the last tip, for any random value', () => {
  for (let last = 0; last < 5; last++) {
    for (const r of [0, 0.2, 0.5, 0.79, 0.9999]) {
      expect(pickTip(5, last, () => r)).not.toBe(last);
    }
  }
});

test('every other tip can come up', () => {
  const seen = new Set([0, 0.25, 0.5, 0.75].map((r) => pickTip(5, 2, () => r)));
  expect([...seen].sort()).toEqual([0, 1, 3, 4]);
});

test('a single tip is always shown, and the first opening can show any tip', () => {
  expect(pickTip(1, 0)).toBe(0);
  expect(pickTip(3, undefined, () => 0.99)).toBe(2);
});
