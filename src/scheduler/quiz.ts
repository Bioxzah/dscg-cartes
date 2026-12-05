// The "Faire un quiz" mode: a one-off test on a deck, with a score. Pure: no storage, no clock,
// and randomness comes from the caller, so it is covered by tests. A quiz never writes to the journal.
import { splitCasAnswer } from '../cards/richText.ts';
import type { Card, CardType } from '../cards/types.ts';

/** Card types a quiz asks: the app checks a qcm, the learner marks the others right or wrong. */
export const QUIZ_TYPES: readonly CardType[] = ['qcm', 'ecriture', 'calcul'];
export const QUIZ_SIZE = 20;
/** A deck offers a quiz once it has this many quiz cards. */
export const QUIZ_MIN = 5;

export type Random = () => number;

/** Fisher–Yates shuffle of a copy. */
export function shuffle<T>(items: readonly T[], random: Random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j] as T, out[i] as T];
  }
  return out;
}

export function quizCards(cards: readonly Card[]): Card[] {
  return cards.filter((c) => QUIZ_TYPES.includes(c.type));
}

/** Picks up to `size` quiz cards at random, keeping about the deck's mix of qcm and other types. */
export function pickQuiz(cards: readonly Card[], random: Random, size = QUIZ_SIZE): string[] {
  return shuffle(quizCards(cards), random)
    .slice(0, size)
    .map((c) => c.id);
}

/** Order in which to show a qcm's choices: shuffled, so the right answer's place is not learned. */
export function choiceOrder(count: number, random: Random): number[] {
  return shuffle(
    Array.from({ length: count }, (_, i) => i),
    random,
  );
}

export interface QuizResult {
  cardId: string;
  ok: boolean;
  /** Case quiz only: the step where the learner went wrong. */
  miss?: CasMiss;
}

export function quizScore(results: readonly QuizResult[]): { right: number; total: number; mistakes: string[] } {
  return {
    right: results.filter((r) => r.ok).length,
    total: results.length,
    mistakes: results.filter((r) => !r.ok).map((r) => r.cardId),
  };
}

// ---------- Case quiz: only `cas` cards, to check the learner can solve a case end to end. ----------

export const CAS_SIZE = 10;
/** A chapter offers a case quiz once it has this many cases. */
export const CAS_MIN = 3;

/** Where a case went wrong: the learner taps the first step they missed. */
export const CAS_MISSES = ['probleme', 'regle', 'application', 'piege'] as const;
export type CasMiss = (typeof CAS_MISSES)[number];

export const CAS_MISS_LABELS: Record<CasMiss, string> = {
  probleme: 'Problème',
  regle: 'Règle',
  application: 'Application',
  piege: 'Piège',
};

export const CAS_MISS_TIPS: Record<CasMiss, string> = {
  probleme: 'Avant de chercher la règle, pose la question : qui demande quoi, à qui, et sur quel fondement ?',
  regle: 'Les règles ne sont pas encore sûres : relis la fiche sur les cas ratés, puis refais un quiz.',
  application: 'Confronte chaque condition aux faits, une par une, avant de conclure.',
  piege: 'Avant de conclure, cherche ce qui cloche : une date, un délai, un pro face à un conso, une clause, un mot de l’énoncé.',
};

export function casCards(cards: readonly Card[]): Card[] {
  return cards.filter((c) => c.type === 'cas');
}

/** True when the case's answer has a « Piège » step. */
export function hasTrap(card: Card): boolean {
  return splitCasAnswer(card.reponse)?.some((s) => s.label === 'Piège') ?? false;
}

/** Picks up to `size` cases at random, without repeats. */
export function pickCas(cards: readonly Card[], random: Random, size = CAS_SIZE): string[] {
  return shuffle(casCards(cards), random)
    .slice(0, size)
    .map((c) => c.id);
}

/** How many cases went wrong at each step, and the step that went wrong most (first in step order on a tie). */
export function casReport(results: readonly QuizResult[]): { misses: Record<CasMiss, number>; weakest: CasMiss | null } {
  const misses: Record<CasMiss, number> = { probleme: 0, regle: 0, application: 0, piege: 0 };
  for (const r of results) if (!r.ok && r.miss) misses[r.miss] += 1;
  let weakest: CasMiss | null = null;
  for (const m of CAS_MISSES) if (misses[m] > 0 && (weakest === null || misses[m] > misses[weakest])) weakest = m;
  return { misses, weakest };
}
