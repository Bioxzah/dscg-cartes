// Progress of a chapter or theme test, kept on this device so it can be resumed later.
// The answers themselves are in the journal; losing this (private mode, cleared data) only loses the score.
import { parseTest, testKey, type ChapterTest } from '../scheduler/chapterTest.ts';

export function loadTest(deckId: string, themeId?: string): ChapterTest | null {
  try {
    return parseTest(localStorage.getItem(testKey(deckId, themeId)));
  } catch {
    return null;
  }
}

export function saveTest(deckId: string, themeId: string | undefined, test: ChapterTest): void {
  try {
    localStorage.setItem(testKey(deckId, themeId), JSON.stringify(test));
  } catch {
    // Storage unavailable: the test still works, it just cannot be resumed.
  }
}

export function clearTest(deckId: string, themeId?: string): void {
  try {
    localStorage.removeItem(testKey(deckId, themeId));
  } catch {
    // Nothing to do.
  }
}
