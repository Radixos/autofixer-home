import { useCallback, useRef, useState } from 'react';
import { findFix, tips, type Item } from '../../data';
import type { Question } from '../../domain/mechanic';
import { pickTip } from '../../domain/pickTip';
import { motion } from '../../theme';

/** What the drawer shows. */
export type SheetMode =
  | { mode: 'resolve'; itemId: string; tipIndex: number }
  | { mode: 'fix'; itemId: string; tipIndex: number }
  | { mode: 'parts'; itemId: string; tipIndex: number }
  | { mode: 'mechanic'; question: Question };

/** `key` changes on every opening, so content and its entry animation start fresh. */
export type SheetRequest = SheetMode & { key: number };

export type SheetControls = {
  request: SheetRequest | null;
  open: boolean;
  show: (mode: SheetMode) => void;
  /** Opens the ways to resolve an item, with a fact that differs from the last one shown for it. */
  showResolve: (item: Item) => void;
  /** Opens the DIY guide with a tip that differs from the last one shown for that guide. */
  showFix: (item: Item) => void;
  /** The tip last shown for an item's guide, so going back to the guide keeps it. */
  lastTipFor: (item: Item) => number;
  close: () => void;
  /** Closes first, then runs the change, so the driver sees the list react. */
  closeThen: (change: () => void) => void;
};

export function useSheet(): SheetControls {
  const [request, setRequest] = useState<SheetRequest | null>(null);
  const [open, setOpen] = useState(false);
  const openings = useRef(0);
  const lastTip = useRef<Record<string, number>>({});

  const show = (mode: SheetMode) => {
    openings.current += 1;
    setRequest({ ...mode, key: openings.current });
    setOpen(true);
  };
  const close = useCallback(() => setOpen(false), []);
  const nextTip = (key: string, count: number) => {
    const index = count > 0 ? pickTip(count, lastTip.current[key]) : 0;
    lastTip.current[key] = index;
    return index;
  };

  return {
    request,
    open,
    show,
    showResolve: (item) => {
      show({ mode: 'resolve', itemId: item.id, tipIndex: nextTip(`resolve:${item.id}`, tips[item.id]?.length ?? 0) });
    },
    showFix: (item) => {
      const fix = findFix(item.fixId);
      if (!fix) return;
      show({ mode: 'fix', itemId: item.id, tipIndex: nextTip(fix.id, fix.tips.length) });
    },
    lastTipFor: (item) => lastTip.current[item.fixId ?? ''] ?? 0,
    close,
    closeThen: (change) => {
      close();
      setTimeout(change, motion.doneAfterCloseMs);
    },
  };
}
