import { colors, status } from './index';

/** WCAG 2.1 contrast ratio between two #RRGGBB colours. */
function contrast(a: string, b: string): number {
  const luminance = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const TEXT = 4.5;
const NON_TEXT = 3;

// Every text colour on every background it is drawn on in the app.
const textPairs: [string, string, string][] = [
  ['ink on card', colors.ink, colors.card],
  ['muted text on card', colors.inkMuted, colors.card],
  ['muted text on page', colors.inkMuted, colors.page],
  ['muted text on navy', colors.onNavyMuted, colors.navy],
  ['main button label', colors.onAccent, colors.action],
  ['pressed main button label', colors.onAccent, colors.actionPressed],
  ['orange caption on tint', colors.accentPressed, colors.accentTint],
  ...(['ok', 'soon', 'stop'] as const).flatMap((level): [string, string, string][] => [
    [`${level} on navy`, status[level].onNavy, colors.navy],
    [`${level} on card`, status[level].onLight, colors.card],
    [`${level} on page`, status[level].onLight, colors.page],
    [`${level} on its tint`, status[level].onLight, status[level].tint],
  ]),
];

test.each(textPairs)('%s passes 4.5:1', (_, fg, bg) => {
  expect(contrast(fg, bg)).toBeGreaterThanOrEqual(TEXT);
});

test.each([
  ['control border on card', colors.control, colors.card],
  ['neutral chart bar on page', colors.control, colors.page],
])('%s passes 3:1', (_, fg, bg) => {
  expect(contrast(fg, bg)).toBeGreaterThanOrEqual(NON_TEXT);
});
