import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import type { Catalog, ChapterNode } from '../cards/catalog.ts';
import { chapterLabel } from '../cards/catalog.ts';
import type { Card } from '../cards/types.ts';
import { CardView } from '../components/CardView.tsx';
import { RichText } from '../components/RichText.tsx';
import { ueLabel } from '../components/ueColor.ts';
import { useAppData } from '../data/AppData.tsx';
import {
  CAS_MISSES,
  CAS_MISS_LABELS,
  CAS_MISS_TIPS,
  casCards,
  casReport,
  hasTrap,
  pickCas,
  quizScore,
  type CasMiss,
  type QuizResult,
} from '../scheduler/quiz.ts';
import { NotFound } from './NotFound.tsx';

/** Every case of a chapter: its revision cases and its quiz-only (trap) cases. */
export function chapterCases(ch: ChapterNode): Card[] {
  return casCards([...ch.themes.flatMap((t) => t.cards), ...ch.quizOnly]);
}

interface Scope {
  /** Shown above the title. */
  label: string;
  title: string;
  cases: Card[];
  /** A mixed quiz across chapters: the card hides its theme until the answer. */
  mixed: boolean;
}

/** The route's scope: a deck id (one chapter) or a UE id such as "UE1" (the mock exam). */
function findScope(catalog: Catalog, scope: string): Scope | null {
  const ue = catalog.tree.find((u) => u.ue === scope);
  if (ue) {
    return { label: ueLabel(ue.ue), title: 'Examen blanc', cases: ue.chapters.flatMap(chapterCases), mixed: true };
  }
  const ch = catalog.tree.flatMap((u) => u.chapters).find((c) => c.deck.id === scope);
  if (ch) return { label: `${chapterLabel(ch.deck.chapitre)} · ${ch.deck.titre}`, title: 'Quiz cas', cases: chapterCases(ch), mixed: false };
  return null;
}

/** A new quiz each time the route is entered, even from its own "Refaire" button. */
export function CasQuizRoute() {
  const location = useLocation();
  return <CasQuizScreen key={location.key} />;
}

/** Cases only: solve each one, then say where it went wrong. A score, no effect on the schedule. */
function CasQuizScreen() {
  const { scope: scopeId = '' } = useParams();
  const navigate = useNavigate();
  const { catalog } = useAppData();
  const scope = useMemo(() => findScope(catalog, scopeId), [catalog, scopeId]);
  const [ids] = useState(() => (scope ? pickCas(scope.cases, Math.random) : []));
  const [results, setResults] = useState<QuizResult[]>([]);
  const [revealed, setRevealed] = useState(false);
  const exit = '/paquets';

  const cardId = ids[results.length];
  const card = cardId ? catalog.cardsById.get(cardId) : undefined;
  const place = cardId ? catalog.placeOf.get(cardId) : undefined;
  const misses: CasMiss[] = card ? CAS_MISSES.filter((m) => m !== 'piege' || hasTrap(card)) : [];

  const record = (ok: boolean, miss?: CasMiss) => {
    if (!cardId) return;
    setResults((r) => [...r, miss ? { cardId, ok, miss } : { cardId, ok }]);
    setRevealed(false);
    window.scrollTo(0, 0);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || !card) return;
      if (e.key === 'Escape') return navigate(exit);
      if (!revealed && (e.key === ' ' || e.key === 'Enter')) return setRevealed(true);
      if (!revealed) return;
      if (e.key === 'Enter' || e.key === 'j') return record(true);
      const miss = misses[Number(e.key) - 1];
      if (miss) record(false, miss);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!scope) return <NotFound />;
  if (ids.length === 0) {
    return (
      <main className="screen">
        <h1 className="screen-title">Pas de cas ici</h1>
        <p className="muted">Ce chapitre n’a pas encore de cas pratiques.</p>
        <Link className="primary block" to={exit}>Retour aux paquets</Link>
      </main>
    );
  }

  if (!card || !place) {
    const score = quizScore(results);
    const { misses: byStep, weakest } = casReport(results);
    const pct = Math.round((score.right / score.total) * 100);
    const worst = Math.max(1, ...Object.values(byStep));
    return (
      <main className="screen">
        <p className="label">{scope.label}</p>
        <h1 className="screen-title">{scope.title} terminé</h1>
        <div className="panel quiz-score">
          <div className="stat-value">{score.right} / {score.total}</div>
          <p className="muted">
            {pct >= 85 ? 'Tu déroules les cas proprement. Prêt pour le jour J.' : pct >= 60 ? 'Bonne base : reprends les cas ci-dessous.' : 'Reprends la fiche sur les cas ci-dessous, puis refais un quiz.'}
          </p>
        </div>
        {weakest && (
          <>
            <h2 className="section-title">Où tu cales</h2>
            <div className="panel cas-weak">
              <ul className="cas-weak-bars">
                {CAS_MISSES.map((m) => (
                  <li key={m}>
                    <span>{CAS_MISS_LABELS[m]}</span>
                    <span className="track"><span className="fill" style={{ width: `${(byStep[m] / worst) * 100}%` }} /></span>
                    <span className="n">{byStep[m]}</span>
                  </li>
                ))}
              </ul>
              <p className="cas-weak-tip"><b>{CAS_MISS_LABELS[weakest]} :</b> {CAS_MISS_TIPS[weakest]}</p>
            </div>
          </>
        )}
        {score.mistakes.length > 0 && (
          <>
            <h2 className="section-title">À revoir</h2>
            <ul className="panel rows quiz-mistakes">
              {results.filter((r) => !r.ok).map((r) => {
                const c = catalog.cardsById.get(r.cardId);
                return (
                  c && (
                    <li key={r.cardId}>
                      <Link className="row" to={`/carte/${r.cardId}`}>
                        <span className="row-main">
                          <span className="row-title"><RichText text={c.question.split('\n\n').pop() ?? c.question} /></span>
                          <span className="mastery">
                            {r.miss ? `Raté : ${CAS_MISS_LABELS[r.miss]}` : 'Raté'}
                            {scope.mixed && ` · ${catalog.placeOf.get(r.cardId)?.deck.titre ?? ''}`}
                          </span>
                        </span>
                        <span className="chevron" aria-hidden="true">›</span>
                      </Link>
                    </li>
                  )
                );
              })}
            </ul>
          </>
        )}
        <button className="primary block" onClick={() => navigate(`/cas/${scopeId}`)}>Refaire un {scope.title.toLowerCase()}</button>
        <Link className="secondary block" to={exit}>Retour aux paquets</Link>
      </main>
    );
  }

  return (
    <div className="session">
      <header className="session-top">
        <Link className="icon-btn" to={exit} aria-label="Quitter le quiz">✕</Link>
        <span className="label">{scope.title} · {results.length + 1} / {ids.length}</span>
        <span className="icon-btn" aria-hidden="true" />
      </header>
      <main className="session-body">
        <CardView card={card} theme={place.theme} deckId={place.deck.id} showAnswer={revealed} onReveal={() => setRevealed(true)} hideTheme={scope.mixed} />
      </main>
      <footer className="session-actions">
        {!revealed ? (
          <button className="primary" onClick={() => setRevealed(true)}>Voir le corrigé</button>
        ) : (
          <div className="cas-grades">
            <button className="grade easy" onClick={() => record(true)}>
              <span className="grade-label">Tout juste</span>
            </button>
            <p className="cas-grades-hint muted">Sinon, où as-tu calé en premier ?</p>
            {misses.map((m) => (
              <button key={m} className="grade again" onClick={() => record(false, m)}>
                <span className="grade-label">{CAS_MISS_LABELS[m]}</span>
              </button>
            ))}
          </div>
        )}
      </footer>
    </div>
  );
}
