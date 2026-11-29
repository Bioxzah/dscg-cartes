// "Tester tout le chapitre / tout le thème": every card of a deck or a theme, shuffled, each asked once.
// The answers go to the journal like a free session (they count in the schedule); this module only keeps
// the test's own progress (order, answers so far) so it can be resumed. Pure: no storage, no clock.
import { shuffle, type Random } from './quiz.ts';

export interface TestAnswer {
  cardId: string;
  ok: boolean;
}

export interface ChapterTest {
  /** All the cards of the test, in the order they are asked. */
  ids: readonly string[];
  answers: readonly TestAnswer[];
}

/** Storage key of a test: one per deck, and one per theme. */
export function testKey(deckId: string, themeId?: string): string {
  return themeId ? `test:${deckId}/${themeId}` : `test:${deckId}`;
}

export function newTest(cardIds: readonly string[], random: Random): ChapterTest {
  return { ids: shuffle(cardIds, random), answers: [] };
}

/** Cards not answered yet, in test order. */
export function remainingIds(test: ChapterTest): string[] {
  const done = new Set(test.answers.map((a) => a.cardId));
  return test.ids.filter((id) => !done.has(id));
}

export function isFinished(test: ChapterTest): boolean {
  return remainingIds(test).length === 0;
}

/**
 * A stored test is resumable if it is unfinished and still matches the deck: cards removed from the
 * deck are dropped, and a test whose cards are all gone is not resumable.
 */
export function resumable(test: ChapterTest | null, deckCardIds: readonly string[]): ChapterTest | null {
  if (!test) return null;
  const known = new Set(deckCardIds);
  const ids = test.ids.filter((id) => known.has(id));
  const answers = test.answers.filter((a) => known.has(a.cardId));
  const kept = { ids, answers };
  return ids.length > 0 && !isFinished(kept) ? kept : null;
}

/** Adds this sitting's answers to the ones already stored. A card is counted once: its first answer. */
export function withAnswers(base: ChapterTest, answers: readonly TestAnswer[]): ChapterTest {
  const seen = new Set(base.answers.map((a) => a.cardId));
  const added: TestAnswer[] = [];
  for (const a of answers) {
    if (seen.has(a.cardId)) continue;
    seen.add(a.cardId);
    added.push(a);
  }
  return { ids: base.ids, answers: [...base.answers, ...added] };
}

export function testScore(test: ChapterTest): { right: number; total: number; mistakes: string[] } {
  return {
    right: test.answers.filter((a) => a.ok).length,
    total: test.ids.length,
    mistakes: test.answers.filter((a) => !a.ok).map((a) => a.cardId),
  };
}

/** Parses a stored test, or null if it is missing or malformed. */
export function parseTest(raw: string | null): ChapterTest | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw) as Partial<ChapterTest>;
    if (!Array.isArray(v.ids) || !Array.isArray(v.answers)) return null;
    const ids = v.ids.filter((x): x is string => typeof x === 'string');
    const answers = v.answers.filter(
      (a): a is TestAnswer => !!a && typeof (a as TestAnswer).cardId === 'string' && typeof (a as TestAnswer).ok === 'boolean',
    );
    return { ids, answers };
  } catch {
    return null;
  }
}
