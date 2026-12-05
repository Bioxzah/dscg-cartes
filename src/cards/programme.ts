// The official programme of each UE (arrêté du 4 août 2025, annexe 2, session 2027), by sous-partie with its
// indicative hours, and which decks cover it. `part` is the share of the sous-partie a deck covers: an
// estimate made when the deck is added (1 = all of it). DCG prerequisites can be asked at the exam: they are a part
// of their own, with an estimated weight (the official programme gives them no hours).
export interface ProgrammePart {
  code: string;
  titre: string;
  heures: number;
  decks: { deck: string; part: number }[];
  /** A DCG prerequisite: outside the official hours, weighted by an estimate. */
  prerequis?: boolean;
}

export interface Programme {
  ue: string;
  /** Official hours of the UE, prerequisites excluded. */
  heures: number;
  parts: ProgrammePart[];
}

export const PROGRAMMES: Programme[] = [
  {
    ue: 'UE1',
    heures: 180,
    parts: [
      { code: 'P', titre: 'Prérequis DCG : droit commun des contrats', heures: 20, prerequis: true, decks: [{ deck: 'ue1-ch01', part: 1 }] },
      { code: '1.1', titre: 'Relations contractuelles : contrats spéciaux, données personnelles, commerce électronique', heures: 25, decks: [{ deck: 'ue1-ch02', part: 0.6 }, { deck: 'ue1-ch03', part: 0.2 }, { deck: 'ue1-ch04', part: 0.2 }] },
      { code: '1.2', titre: 'Éthique des affaires : gouvernance, RSE, LCB-FT, délits des sociétés, contrôle fiscal, fiscalité internationale', heures: 40, decks: [] },
      { code: '2.1', titre: "Financement de l'activité et garanties", heures: 20, decks: [] },
      { code: '2.2', titre: "Structuration : régimes matrimoniaux, sociétés, pactes, groupes, restructurations, associations", heures: 35, decks: [] },
      { code: '2.3', titre: 'Droit de la concurrence et concurrence déloyale', heures: 10, decks: [{ deck: 'ue1-ch02', part: 0.15 }, { deck: 'ue1-ch04', part: 0.15 }] },
      { code: '3.1', titre: "Transmission de l'activité", heures: 20, decks: [] },
      { code: '3.2', titre: 'Entreprises en difficulté', heures: 24, decks: [] },
      { code: '3.3', titre: "Cessation de l'activité", heures: 6, decks: [] },
    ],
  },
  {
    ue: 'UE4',
    heures: 180,
    parts: [
      { code: 'P', titre: 'Prérequis DCG : bases de la comptabilité, postes retraités en consolidation', heures: 20, prerequis: true, decks: [{ deck: 'ue4-bases', part: 0.5 }, { deck: 'ue4-ch00', part: 0.5 }] },
      { code: '1', titre: 'Opérations de restructuration : cadre, parité, écritures, fiscalité', heures: 25, decks: [{ deck: 'ue4-ch15', part: 0.5 }] },
      { code: '2.1', titre: 'Principes de consolidation : IASB, cadre légal, obligation de consolider', heures: 10, decks: [{ deck: 'ue4-ch01', part: 0.5 }, { deck: 'ue4-ch02', part: 0.5 }] },
      { code: '2.2', titre: 'Processus de consolidation : périmètre, méthodes, retraitements, éliminations', heures: 60, decks: [] },
      { code: '2.3', titre: 'Documents de synthèse des groupes', heures: 10, decks: [] },
      { code: '3.1', titre: 'Cadre légal et institutionnel de la profession', heures: 20, decks: [{ deck: 'ue4-ch13', part: 0.6 }] },
      { code: '3.2', titre: 'Mission de certification des états financiers', heures: 30, decks: [{ deck: 'ue4-ch13', part: 0.2 }, { deck: 'ue4-ch13b', part: 0.6 }] },
      { code: '3.3', titre: 'Cadre conceptuel du reporting de durabilité', heures: 15, decks: [{ deck: 'ue4-ch13', part: 0.2 }] },
      { code: '3.4', titre: "Démarche générale d'audit de durabilité", heures: 10, decks: [] },
    ],
  },
];
