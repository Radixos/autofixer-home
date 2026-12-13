import { cars } from '../data';
import { answerFor } from './mechanic';
import { carStatus, withDone } from './status';

const yaris = cars.find((c) => c.id === 'yaris')!;
const squeal = yaris.mechanic.find((q) => q.id === 'squeal')!;

test('free text gets an honest low-confidence answer with no invented sources', () => {
  const answer = answerFor({ label: 'Stuka z przodu' }, yaris, carStatus(yaris).items);
  expect(answer.confidence).toBe('niska');
  expect(answer.sources).toEqual([]);
  expect(answer.itemId).toBeUndefined();
});

test('a scripted answer follows the live state of the car', () => {
  const before = answerFor(squeal, yaris, carStatus(yaris).items).text;
  const fixed = withDone(yaris, ['pads-front']);
  const after = answerFor(squeal, fixed, carStatus(fixed).items).text;
  expect(before).toContain('po limicie');
  expect(after).not.toContain('po limicie');
});
