import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import { haptics, type HapticEvent } from '../theme';

/** The emulator cannot vibrate, so in development every call also logs, to check its timing. */
export function haptic(event: HapticEvent): void {
  if (__DEV__) console.log(`[haptic] ${event}`);
  const spec = haptics[event];
  const done =
    Platform.OS === 'android' ? Haptics.performAndroidHapticsAsync(spec.android) : Haptics.impactAsync(spec.ios);
  // Haptics are a nicety: a device without a motor must not surface an error.
  done.catch(() => undefined);
}
