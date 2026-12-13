import type { Car, MechanicQuestion } from '../data/types';
import { fillAnswer } from './copy';
import type { ItemView } from './status';

export type MechanicAnswer = {
  text: string;
  sources: string[];
  confidence: MechanicQuestion['confidence'] | 'niska';
  itemId?: string;
};

/** A question from the chips carries its scripted answer; free text has only a label. */
export type Question = MechanicQuestion | { label: string };

/**
 * Demo stand-in for the AI agent. A real agent would call tools for the same facts;
 * the rule shown here stays: answer from this car's data, name the sources, and say
 * plainly when the data is not enough instead of guessing.
 */
export function answerFor(question: Question, car: Car, views: readonly ItemView[]): MechanicAnswer {
  if (!('answer' in question)) {
    return {
      text:
        'Nie mam jeszcze dość danych, żeby odpowiedzieć na to pewnie, a nie chcę zgadywać. ' +
        'Napisz, kiedy to się dzieje, przy jakiej prędkości i od kiedy. ' +
        'Jeśli objaw dotyczy hamulców albo układu kierowniczego, do czasu sprawdzenia jedź ostrożnie.',
      sources: [],
      confidence: 'niska',
    };
  }
  return {
    text: fillAnswer(question.answer, car, views),
    sources: question.sources,
    confidence: question.confidence,
    itemId: question.itemId,
  };
}
