import { describe, expect, it } from 'vitest';
import type { Programme } from '../cards/programme.ts';
import { PROGRAMMES } from '../cards/programme.ts';
import { programmeStatus } from './programme.ts';

const prog: Programme = {
  ue: 'UE9',
  heures: 100,
  parts: [
    { code: '1', titre: 'A', heures: 60, decks: [{ deck: 'a', part: 0.5 }, { deck: 'b', part: 0.5 }] },
    { code: '2', titre: 'B', heures: 40, decks: [] },
  ],
};

describe('programme status', () => {
  it('weighs each part by its hours, counting only decks present', () => {
    const s = programmeStatus(prog, new Map([['a', { total: 10, mastered: 5 }]]));
    expect(s.parts[0]).toMatchObject({ covered: 0.5, mastered: 0.25 });
    expect(s.covered).toBeCloseTo(0.3);
    expect(s.mastered).toBeCloseTo(0.15);
  });

  it('caps a part at 100 % and ignores empty decks', () => {
    const p: Programme = { ...prog, parts: [{ code: '1', titre: 'A', heures: 10, decks: [{ deck: 'a', part: 0.8 }, { deck: 'b', part: 0.8 }, { deck: 'c', part: 1 }] }] };
    const s = programmeStatus(p, new Map([['a', { total: 4, mastered: 4 }], ['b', { total: 4, mastered: 4 }], ['c', { total: 0, mastered: 0 }]]));
    expect(s.covered).toBe(1);
    expect(s.mastered).toBe(1);
  });

  it('matches the official hours: 180 h per UE besides prerequisites, each part covered at most once', () => {
    for (const p of PROGRAMMES) {
      expect(p.parts.filter((x) => !x.prerequis).reduce((n, x) => n + x.heures, 0)).toBe(p.heures);
      for (const part of p.parts) expect(part.decks.reduce((n, d) => n + d.part, 0)).toBeLessThanOrEqual(1);
    }
  });
});
