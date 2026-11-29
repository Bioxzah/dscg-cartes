// Where the learner stands on a whole UE: the share of the official programme already in the app, and the
// share mastered. Each sous-partie weighs its hours. Pure: the caller gives the decks present and their counts.
import type { Programme } from '../cards/programme.ts';

export interface DeckCounts {
  total: number;
  mastered: number;
}

export interface PartStatus {
  code: string;
  titre: string;
  heures: number;
  /** Share of the sous-partie covered by decks present in the app, 0 to 1. */
  covered: number;
  /** Share of the sous-partie mastered, 0 to 1. */
  mastered: number;
}

export interface ProgrammeStatus {
  ue: string;
  heures: number;
  covered: number;
  mastered: number;
  parts: PartStatus[];
}

export function programmeStatus(programme: Programme, decks: ReadonlyMap<string, DeckCounts>): ProgrammeStatus {
  const parts = programme.parts.map((p) => {
    let covered = 0;
    let mastered = 0;
    for (const { deck, part } of p.decks) {
      const counts = decks.get(deck);
      if (!counts || counts.total === 0) continue;
      covered += part;
      mastered += part * (counts.mastered / counts.total);
    }
    return { code: p.code, titre: p.titre, heures: p.heures, covered: Math.min(1, covered), mastered: Math.min(1, mastered) };
  });
  const total = parts.reduce((n, p) => n + p.heures, 0) || 1;
  return {
    ue: programme.ue,
    heures: parts.reduce((n, p) => n + p.heures, 0),
    covered: parts.reduce((n, p) => n + p.heures * p.covered, 0) / total,
    mastered: parts.reduce((n, p) => n + p.heures * p.mastered, 0) / total,
    parts,
  };
}
