import carsJson from './cars.json';
import fixesJson from './fixes.json';
import tipsJson from './tips.json';
import type { Car, Fix } from './types';

// JSON imports are widened (string instead of the 'km' | 'date' union), so the cast lives here, once.
// `data.test.ts` checks the files against the rules the types cannot express.
export const cars = carsJson as Car[];
export const fixes = fixesJson as Fix[];
/** Short facts per item id, shown at random when the driver opens that item. */
export const tips: Record<string, string[]> = tipsJson;

export function findFix(fixId: string | undefined): Fix | undefined {
  return fixes.find((fix) => fix.id === fixId);
}

export type { Car, Fix, Item, MechanicQuestion, Part } from './types';
