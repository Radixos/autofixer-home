import { useMemo, useState } from 'react';
import { cars, type Car } from '../../data';
import { carStatus, withDone, type CarStatus } from '../../domain/status';
import { haptic } from '../../ui/haptics';

const NONE_DONE: readonly string[] = [];

export type Garage = {
  car: Car;
  status: CarStatus;
  carIndex: number;
  carCount: number;
  isDone: (itemId: string) => boolean;
  switchCar: () => void;
  toggleDone: (itemId: string) => void;
};

/** Screen state: which car is shown and which items the driver marked done. In memory only. */
export function useGarage(): Garage {
  const [carIndex, setCarIndex] = useState(0);
  const [doneByCar, setDoneByCar] = useState<Record<string, string[]>>({});

  const baseCar = cars[carIndex];
  const doneIds = doneByCar[baseCar.id] ?? NONE_DONE;
  const car = useMemo(() => withDone(baseCar, doneIds), [baseCar, doneIds]);
  const status = useMemo(() => carStatus(car), [car]);

  const switchCar = () => {
    const next = (carIndex + 1) % cars.length;
    const nextCar = cars[next];
    const nextLevel = carStatus(withDone(nextCar, doneByCar[nextCar.id] ?? NONE_DONE)).level;
    // One haptic per tap: a switch into "stop driving" warns instead of ticking.
    haptic(nextLevel === 'stop' ? 'stopWarning' : 'carSwitch');
    setCarIndex(next);
  };

  const toggleDone = (itemId: string) => {
    const wasDone = doneIds.includes(itemId);
    haptic(wasDone ? 'undo' : 'done');
    setDoneByCar({
      ...doneByCar,
      [baseCar.id]: wasDone ? doneIds.filter((id) => id !== itemId) : [...doneIds, itemId],
    });
  };

  return {
    car,
    status,
    carIndex,
    carCount: cars.length,
    isDone: (itemId) => doneIds.includes(itemId),
    switchCar,
    toggleDone,
  };
}
