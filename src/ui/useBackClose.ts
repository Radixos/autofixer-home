import { useEffect } from 'react';
import { BackHandler } from 'react-native';

/** While `open`, the Android back button closes the overlay instead of leaving the app. */
export function useBackClose(open: boolean, onClose: () => void): void {
  useEffect(() => {
    if (!open) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => sub.remove();
  }, [open, onClose]);
}
