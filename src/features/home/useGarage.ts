import { useMemo, useState } from 'react';
import { cars, type Car } from '../../data';
import { carStatus, withDone, type CarStatus } from '../../domain/status';
import { haptic } from '../../ui/haptics';

const NONE_DONE: readonly string[] = [];

export type FleetEntry = { car: Car; status: CarStatus };

export type Garage = {
  car: Car;
  status: CarStatus;
  carIndex: number;
  /** Every car with done items applied, for the car picker. */
  fleet: FleetEntry[];
  isDone: (itemId: string) => boolean;
  selectCar: (index: number) => void;
  toggleDone: (itemId: string) => void;
};

/** Screen state: which car is shown and which items the driver marked done. In memory only. */
export function useGarage(): Garage {
  const [carIndex, setCarIndex] = useState(0);
  const [doneByCar, setDoneByCar] = useState<Record<string, readonly string[]>>({});

  const fleet = useMemo(
    () =>
      cars.map((base) => {
        const car = withDone(base, doneByCar[base.id] ?? NONE_DONE);
        return { car, status: carStatus(car) };
      }),
    [doneByCar],
  );
  const { car, status } = fleet[carIndex];
  const doneIds = doneByCar[car.id] ?? NONE_DONE;

  const selectCar = (index: number) => {
    if (index === carIndex) return;
    // One haptic per tap: a switch into "stop driving" warns instead of ticking.
    haptic(fleet[index].status.level === 'stop' ? 'stopWarning' : 'carSwitch');
    setCarIndex(index);
  };

  const toggleDone = (itemId: string) => {
    const wasDone = doneIds.includes(itemId);
    haptic(wasDone ? 'undo' : 'done');
    setDoneByCar({
      ...doneByCar,
      [car.id]: wasDone ? doneIds.filter((id) => id !== itemId) : [...doneIds, itemId],
    });
  };

  return {
    car,
    status,
    carIndex,
    fleet,
    isDone: (itemId) => doneIds.includes(itemId),
    selectCar,
    toggleDone,
  };
}
