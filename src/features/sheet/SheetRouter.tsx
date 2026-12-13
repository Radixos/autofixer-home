import { findFix, tips } from '../../data';
import { answerFor } from '../../domain/mechanic';
import type { Garage } from '../home/useGarage';
import { FixContent } from './FixContent';
import { MechanicContent } from './MechanicContent';
import { PartsContent } from './PartsContent';
import { ResolveContent } from './ResolveContent';
import type { Cart } from './useCart';
import type { SheetControls, SheetRequest } from './useSheet';

type Props = { request: SheetRequest; garage: Garage; sheet: SheetControls; cart: Cart };

/** Picks the drawer content for a request; always reads the live car, so content follows "done" changes. */
export function SheetRouter({ request: r, garage, sheet, cart }: Props) {
  const { car, status } = garage;
  const markDone = (itemId: string) => sheet.closeThen(() => garage.toggleDone(itemId));

  if (r.mode === 'mechanic') {
    const answer = answerFor(r.question, car, status.items);
    const target = car.items.find((i) => i.id === answer.itemId && i.fixId);
    return (
      <MechanicContent
        car={car}
        question={r.question.label}
        answer={answer}
        onShowFix={target ? () => sheet.showFix(target) : undefined}
      />
    );
  }

  const view = status.items.find((v) => v.item.id === r.itemId);
  if (!view) return null;
  const { item } = view;
  const fix = findFix(item.fixId);

  if (r.mode === 'resolve') {
    const question = car.mechanic.find((q) => q.itemId === item.id);
    return (
      <ResolveContent
        view={view}
        fix={fix}
        tip={tips[item.id]?.[r.tipIndex]}
        done={garage.isDone(item.id)}
        onFix={() => sheet.showFix(item)}
        onParts={() => sheet.show({ mode: 'parts', itemId: item.id, tipIndex: sheet.lastTipFor(item) })}
        onAsk={question ? () => sheet.show({ mode: 'mechanic', question }) : undefined}
        onToggleDone={() => markDone(item.id)}
      />
    );
  }

  if (r.mode === 'parts') {
    if (!item.part) return null;
    return (
      <PartsContent
        car={car}
        part={item.part}
        remaining={view.remaining}
        inCart={cart.has(car.id, item.id)}
        onBack={() => sheet.show({ mode: 'fix', itemId: item.id, tipIndex: r.tipIndex })}
        onAddToCart={() => cart.add(car.id, item.id)}
      />
    );
  }
  if (!fix) return null;



  return (
    <FixContent
      item={item}
      fix={fix}
      tipIndex={r.tipIndex}
      onChooseParts={() => sheet.show({ mode: 'parts', itemId: item.id, tipIndex: r.tipIndex })}
      onDone={() => (garage.isDone(item.id) ? sheet.close() : markDone(item.id))}
    />
  );
}
