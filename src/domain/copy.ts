import type { Car } from '../data/types';
import { type CarStatus, type ItemView, type Remaining } from './status';

/** Polish plural: 1 dzień, 2-4 dni (but 12-14 dni), 5+ dni. */
export function plural(n: number, one: string, few: string, many: string): string {
  const abs = Math.abs(n);
  if (abs === 1) return one;
  const lastTwo = abs % 100;
  const last = abs % 10;
  return last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14) ? few : many;
}

/** Thousands split with a non-breaking space, as Polish typography does: 148 300. */
export function groupDigits(n: number): string {
  return Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

/** Wear estimates are not exact, so distances above 1 000 km are rounded to 100 km. */
export function formatKm(km: number): string {
  const abs = Math.abs(km);
  const shown = abs >= 1000 ? Math.round(abs / 100) * 100 : abs;
  return `${groupDigits(shown)} km`;
}

const MONTHS_GENITIVE = [
  'stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca',
  'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia',
];

export function formatDate(iso: string): string {
  const [year, month, day] = iso.split('-').map(Number);
  return `${day} ${MONTHS_GENITIVE[month - 1]} ${year}`;
}

export function formatDays(n: number): string {
  return `${n} ${plural(n, 'dzień', 'dni', 'dni')}`;
}

/** Phrase that reads well after a colon: "Klocki: jeszcze ok. 1 200 km". */
export function describeRemaining(remaining: Remaining): string {
  const { unit, value } = remaining;
  if (unit === 'km') {
    if (value <= 0) return value === 0 ? 'limit właśnie minął' : `${formatKm(value)} po limicie`;
    return `jeszcze ok. ${formatKm(value)}`;
  }
  if (value < 0) return `${formatDays(-value)} po terminie`;
  if (value === 0) return 'termin mija dziś';
  return `za ${formatDays(value)}`;
}

/** Same as describeRemaining, plus the calendar date for date-based items. */
export function describeDue(view: ItemView): string {
  const base = describeRemaining(view.remaining);
  return view.item.due.unit === 'date' ? `${base} (${formatDate(view.item.due.on)})` : base;
}

/** Short value for the status ring: "1 200 km" or "23 dni". */
export function ringValue(remaining: Remaining): string {
  return remaining.unit === 'km' ? formatKm(remaining.value) : formatDays(Math.abs(remaining.value));
}

/** Delivery date against the driving the car has left; null days means the part is already overdue. */
export function describeDelivery(date: string, daysOfDriving: number | null, inTime: boolean): string {
  const arrives = `Dostawa ${formatDate(date)}.`;
  if (daysOfDriving === null) return `${arrives} Do tego czasu nie jedź: limit już minął.`;
  if (inTime) return `${arrives} Zdążysz: zostało ok. ${formatDays(daysOfDriving)} normalnej jazdy.`;
  return `${arrives} Może nie zdążyć: zostało ok. ${formatDays(daysOfDriving)} jazdy. Wybierz szybszą dostawę.`;
}

export const DIFFICULTY_LABEL = { 1: 'Łatwa', 2: 'Średnia', 3: 'Trudna' } as const;

export const RISK_LABEL = {
  safety: 'Dotyczy bezpieczeństwa.',
  legal: 'Wymóg prawny: po terminie grozi kara.',
  comfort: 'Bez kary i bez zagrożenia, ale warto nie zwlekać.',
} as const;

export type Summary = { headline: string; detail: string };

export function summarize(status: CarStatus): Summary {
  const { worst, level } = status;
  const what = `${worst.item.title}, ${describeDue(worst)}`;
  if (level === 'stop') {
    const why = worst.item.risk === 'safety' ? 'To zagraża bezpieczeństwu.' : 'Jazda grozi karą.';
    return { headline: 'Nie jedź', detail: `${what}. ${why}` };
  }
  if (level === 'soon') return { headline: 'Możesz jechać', detail: `Wkrótce: ${what}.` };
  return { headline: 'Wszystko w porządku', detail: `Następne: ${what}.` };
}

/** Fills `{{remaining:<itemId>}}` from live data, so an answer never contradicts the screen. */
export function fillAnswer(template: string, car: Car, views: readonly ItemView[]): string {
  return template.replace(/\{\{remaining:([\w-]+)\}\}/g, (_, id: string) => {
    const view = views.find((v) => v.item.id === id);
    if (!view) throw new Error(`Answer refers to unknown item "${id}" on car ${car.id}`);
    return describeDue(view);
  });
}
