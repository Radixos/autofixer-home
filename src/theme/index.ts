import { AndroidHaptics, ImpactFeedbackStyle } from 'expo-haptics';
import type { TextStyle } from 'react-native';
import type { CarLevel } from '../domain/status';

/** Colours from autofixer.com: navy #1B2431 and orange #EA580C. */
export const colors = {
  page: '#F6F7F9',
  card: '#FFFFFF',
  ink: '#1B2431',
  inkMuted: '#5D5E75',
  line: '#E4E6EB',
  navy: '#1B2431',
  navyRaised: '#253042',
  onNavy: '#FFFFFF',
  onNavyMuted: '#B8BFCC',
  accent: '#EA580C',
  accentPressed: '#C2410C',
  accentTint: '#FFF4EB',
  chipPressed: '#FFE4CC',
  /** Main buttons: the deeper brand orange, so white labels pass 4.5:1 (#EA580C gives 3.6:1). */
  action: '#C2410C',
  actionPressed: '#9A3412',
  /** Borders of unselected radios and checkboxes, and neutral chart bars: 3:1 on white and page. */
  control: '#7C8193',
  glyphHub: '#C9C9D1',
  onAccent: '#FFFFFF',
  backdrop: '#0B1018',
} as const;

/** Status colours: the bright set sits on navy, the deep set on white cards (theme/contrast.test.ts checks 4.5:1). */
export const status: Record<CarLevel, { onNavy: string; onLight: string; tint: string }> = {
  ok: { onNavy: '#4ADE80', onLight: '#15803D', tint: '#DCFCE7' },
  soon: { onNavy: '#FACC15', onLight: '#A16207', tint: '#FEF9C3' },
  stop: { onNavy: '#F87171', onLight: '#B91C1C', tint: '#FEE2E2' },
};

/** Fixed sizes reused across components. */
export const size = { primaryButton: 56, avatar: 56, ring: 132, iconTile: 40 } as const;

export const fonts = {
  medium: 'Montserrat_500Medium',
  semibold: 'Montserrat_600SemiBold',
  bold: 'Montserrat_700Bold',
} as const;

const tabular: TextStyle['fontVariant'] = ['tabular-nums'];

export const type = {
  display: { fontFamily: fonts.bold, fontSize: 28, lineHeight: 34, letterSpacing: -0.4 },
  title: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 26, letterSpacing: -0.2 },
  body: { fontFamily: fonts.medium, fontSize: 16, lineHeight: 22 },
  bodyStrong: { fontFamily: fonts.semibold, fontSize: 16, lineHeight: 22 },
  label: { fontFamily: fonts.semibold, fontSize: 14, lineHeight: 18 },
  caption: { fontFamily: fonts.medium, fontSize: 12, lineHeight: 16 },
  button: { fontFamily: fonts.bold, fontSize: 18, lineHeight: 22 },
  number: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 24, fontVariant: tabular },
} satisfies Record<string, TextStyle>;

export type TypeVariant = keyof typeof type;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const radius = { sm: 10, card: 16, hero: 24, sheet: 28, pill: 999 } as const;
/** Android's minimum touch target. */
export const touch = 48;

export const motion = {
  /** Small overshoot: feels physical without wobbling. */
  sheetOpen: { damping: 20, stiffness: 200, mass: 1 },
  /** Stiffer and fully damped, so closing never bounces back. */
  sheetClose: { damping: 30, stiffness: 320, mass: 1, overshootClamping: true },
  /** Close when dragged past this share of the sheet height... */
  closeDistance: 0.25,
  /** ...or flicked down faster than this (px/s). */
  closeVelocity: 800,
  backdropOpacity: 0.5,
  /** Drawer content appears in sequence. */
  staggerMs: 60,
  enterMs: 260,
  enterRise: 12,
  ringSpring: { damping: 18, stiffness: 120 },
  /** The car menu drops 12 px and grows from 90% height, out of its button. */
  menuDrop: 12,
  menuStartScale: 0.9,
  menuBackdropOpacity: 0.25,
  menuCloseMs: 180,
  /** Cost bars grow one after another. */
  barGrowMs: 520,
  barStaggerMs: 80,
  /** Pressed buttons squeeze slightly. */
  pressScale: 0.96,
  pressSpring: { damping: 18, stiffness: 400 },
  /** Vertical movement before the drawer drag starts, so taps inside it stay taps. */
  dragStartPx: 8,
  /** Upward drag resistance: offset = -sqrt(distance) * factor. */
  dragResistance: 2,
  /** A row marked done slides to its new section. */
  slideMs: 300,
  /** Wait for the drawer to close before the list changes, so the slide is seen. */
  doneAfterCloseMs: 250,
  /** Typing speed of the AI mechanic demo, words per second. */
  typingWordsPerSecond: 28,
  /** Reduced motion: short fades only. */
  reducedMs: 150,
} as const;

export type HapticEvent = 'sheetOpen' | 'sheetDetent' | 'sheetClose' | 'carSwitch' | 'done' | 'undo' | 'stopWarning' | 'select';

/** Android uses the system haptic vocabulary (Expo recommends it over impactAsync); iOS gets the nearest impact. */
export const haptics: Record<HapticEvent, { android: AndroidHaptics; ios: ImpactFeedbackStyle }> = {
  sheetOpen: { android: AndroidHaptics.Context_Click, ios: ImpactFeedbackStyle.Medium },
  sheetDetent: { android: AndroidHaptics.Segment_Tick, ios: ImpactFeedbackStyle.Light },
  sheetClose: { android: AndroidHaptics.Gesture_End, ios: ImpactFeedbackStyle.Light },
  carSwitch: { android: AndroidHaptics.Toggle_On, ios: ImpactFeedbackStyle.Light },
  done: { android: AndroidHaptics.Confirm, ios: ImpactFeedbackStyle.Medium },
  undo: { android: AndroidHaptics.Toggle_Off, ios: ImpactFeedbackStyle.Light },
  stopWarning: { android: AndroidHaptics.Reject, ios: ImpactFeedbackStyle.Heavy },
  select: { android: AndroidHaptics.Virtual_Key, ios: ImpactFeedbackStyle.Light },
};
