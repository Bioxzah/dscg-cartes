import { describe, expect, it } from 'vitest';
import { isFinished, newTest, parseTest, remainingIds, resumable, testKey, testScore, withAnswers } from './chapterTest.ts';

const seq = (values: number[]) => {
  let i = 0;
  return () => values[i++ % values.length] as number;
};

describe('chapter test', () => {
  it('asks every card once, shuffled', () => {
    const t = newTest(['a', 'b', 'c', 'd'], seq([0.1, 0.9, 0.5]));
    expect([...t.ids].sort()).toEqual(['a', 'b', 'c', 'd']);
    expect(t.answers).toEqual([]);
    expect(remainingIds(t)).toEqual(t.ids);
  });

  it('has one key per deck and per theme', () => {
    expect(testKey('ue1-ch01')).toBe('test:ue1-ch01');
    expect(testKey('ue1-ch01', 'formation')).toBe('test:ue1-ch01/formation');
  });

  it('resumes where it stopped, counting each card once', () => {
    const base = { ids: ['a', 'b', 'c'], answers: [{ cardId: 'a', ok: true }] };
    const next = withAnswers(base, [
      { cardId: 'b', ok: false },
      { cardId: 'a', ok: false },
    ]);
    expect(next.answers).toEqual([
      { cardId: 'a', ok: true },
      { cardId: 'b', ok: false },
    ]);
    expect(remainingIds(next)).toEqual(['c']);
    expect(isFinished(next)).toBe(false);
    const done = withAnswers(next, [{ cardId: 'c', ok: true }]);
    expect(isFinished(done)).toBe(true);
    expect(testScore(done)).toEqual({ right: 2, total: 3, mistakes: ['b'] });
  });

  it('only resumes an unfinished test, without cards removed from the deck', () => {
    const t = { ids: ['a', 'b', 'gone'], answers: [{ cardId: 'a', ok: true }] };
    expect(resumable(t, ['a', 'b'])).toEqual({ ids: ['a', 'b'], answers: [{ cardId: 'a', ok: true }] });
    expect(resumable({ ids: ['a'], answers: [{ cardId: 'a', ok: true }] }, ['a'])).toBeNull();
    expect(resumable({ ids: ['gone'], answers: [] }, ['a'])).toBeNull();
    expect(resumable(null, ['a'])).toBeNull();
  });

  it('ignores a malformed stored test', () => {
    expect(parseTest(null)).toBeNull();
    expect(parseTest('{oops')).toBeNull();
    expect(parseTest('{"ids":"x"}')).toBeNull();
    expect(parseTest('{"ids":["a",3],"answers":[{"cardId":"a","ok":true},{"x":1}]}')).toEqual({
      ids: ['a'],
      answers: [{ cardId: 'a', ok: true }],
    });
  });
});
