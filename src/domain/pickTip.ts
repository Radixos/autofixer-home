/**
 * Picks a random tip index that differs from the last one shown.
 * Drawing from the other n-1 tips keeps every one of them equally likely.
 */
export function pickTip(count: number, lastIndex: number | undefined, random: () => number = Math.random): number {
  if (count <= 0) throw new Error('pickTip needs at least one tip');
  if (count === 1) return 0;
  if (lastIndex === undefined || lastIndex < 0 || lastIndex >= count) {
    return Math.floor(random() * count);
  }
  const step = 1 + Math.floor(random() * (count - 1));
  return (lastIndex + step) % count;
}
