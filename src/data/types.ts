/** Why an overdue item matters: worn brakes are dangerous, an expired OC is illegal, late winter tyres are neither in Polish law. */
export type Risk = 'safety' | 'legal' | 'comfort';

/** Parts wear with distance; deadlines run on calendar dates. */
export type Due =
  | { unit: 'km'; atKm: number; warnKm: number; intervalKm: number }
  | { unit: 'date'; on: string; warnDays: number; intervalDays: number };

/** One distributor's offer for the main part. All offers fit the car (VIN checked). */
export type Offer = {
  id: string;
  distributor: string;
  brand: string;
  price: number;
  deliveryDays: number;
};

/** Small parts and supplies the job needs besides the main part. */
export type KitLine = {
  sku: string;
  name: string;
  qty: number;
  price: number;
};

export type Part = {
  name: string;
  /** Key into ui/partPhotos; images are bundled, so the data names them and the UI resolves them. */
  photo: string;
  photoAlt: string;
  offers: Offer[];
  kit: KitLine[];
};

export type PastOrder = {
  date: string;
  lines: { sku: string; name: string; qty: number }[];
};

/** What the same job costs in PLN at a workshop. The DIY cost is derived from the part and kit. */
export type CostComparison = {
  dealer: number;
  independent: number;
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
  part?: Part;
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
  /** Typical daily distance, to turn remaining km into days. */
  kmPerDay: number;
  /** The day the demo data describes, so the demo never drifts with the real clock. */
  asOf: string;
  items: Item[];
  mechanic: MechanicQuestion[];
  /** Past shop orders: the kit skips what the driver already has. */
  orders: PastOrder[];
};

export type Fix = {
  id: string;
  title: string;
  difficulty: 1 | 2 | 3;
  minutes: number;
  tools: string[];
  tips: string[];
};
