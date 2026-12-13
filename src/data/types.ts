/** Why an overdue item matters: worn brakes are dangerous, an expired OC is illegal, late winter tyres are neither in Polish law. */
export type Risk = 'safety' | 'legal' | 'comfort';

/** Parts wear with distance; deadlines run on calendar dates. */
export type Due =
  | { unit: 'km'; atKm: number; warnKm: number; intervalKm: number }
  | { unit: 'date'; on: string; warnDays: number; intervalDays: number };

export type PartOffer = {
  name: string;
  priceMin: number;
  priceMax: number;
};

/** What the same job costs in PLN at each kind of workshop and on your own. */
export type CostComparison = {
  dealer: number;
  independent: number;
  diy: number;
};

export type Item = {
  id: string;
  title: string;
  /** Short noun for tight places such as the status ring. */
  shortTitle: string;
  risk: Risk;
  due: Due;
  /** An item with a DIY guide; only those open the fix drawer. It also carries the car-specific offer. */
  fixId?: string;
  part?: PartOffer;
  costs?: CostComparison;
};

export type MechanicQuestion = {
  id: string;
  label: string;
  /** Answer template; `{{remaining:<itemId>}}` is filled from live car data. */
  answer: string;
  sources: string[];
  confidence: 'wysoka' | 'średnia';
  /** The fix the answer leads to, if any. */
  itemId?: string;
};

export type Car = {
  id: string;
  make: string;
  model: string;
  year: number;
  mileageKm: number;
  /** The day the demo data describes, so the demo never drifts with the real clock. */
  asOf: string;
  items: Item[];
  mechanic: MechanicQuestion[];
};

export type Fix = {
  id: string;
  title: string;
  difficulty: 1 | 2 | 3;
  minutes: number;
  tools: string[];
  tips: string[];
};
