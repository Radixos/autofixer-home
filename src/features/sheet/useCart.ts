import { useState } from 'react';
import { haptic } from '../../ui/haptics';

/** In-memory cart: which car's item has its parts in the cart. No checkout in the demo. */
export function useCart() {
  const [keys, setKeys] = useState<readonly string[]>([]);
  const keyOf = (carId: string, itemId: string) => `${carId}:${itemId}`;
  return {
    has: (carId: string, itemId: string) => keys.includes(keyOf(carId, itemId)),
    add: (carId: string, itemId: string) => {
      const key = keyOf(carId, itemId);
      if (keys.includes(key)) return;
      haptic('done');
      setKeys([...keys, key]);
    },
  };
}

export type Cart = ReturnType<typeof useCart>;
