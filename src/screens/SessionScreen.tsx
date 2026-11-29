import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { CardView } from '../components/CardView.tsx';
import { useAppData } from '../data/AppData.tsx';
import { useSync } from '../sync/SyncProvider.tsx';
import { useSession, type SessionMode } from '../data/useSession.ts';
import { formatDuration, formatInterval } from '../scheduler/format.ts';
import { choiceOrder } from '../scheduler/quiz.ts';
import { recap, remaining, type Session } from '../scheduler/session.ts';
import { newTest, resumable, testScore, withAnswers, type ChapterTest } from '../scheduler/chapterTest.ts';
import { clearTest, loadTest, saveTest } from '../data/testStore.ts';
import { chapterLabel } from '../cards/catalog.ts';
import type { Grade } from '../scheduler/types.ts';

const BUTTONS: { grade: Grade; label: string; key: string; tone: string }[] = [
  { grade: 1, label: 'À revoir', key: '1', tone: 'again' },
  { grade: 3, label: 'Correct', key: '2', tone: 'good' },
  { grade: 4, label: 'Facile', key: '3', tone: 'easy' },
];

const CAS_GRID = ['Problème posé', 'Règle et ses conditions', 'Application aux faits', 'Conclusion et conseil'];

export function DailySessionScreen() {
  return <SessionScreen mode={{ kind: 'daily' }} />;
}

export function FreeSessionScreen() {
  const { deckId = '', themeId = '' } = useParams();
  return <SessionScreen mode={{ kind: 'libre', deckId, themeId }} />;
}

/** A new screen each time the route is entered, so "Refaire les ratées" starts a fresh test. */
export function TestRoute() {
  const location = useLocation();
  return <TestSessionScreen key={location.key} />;
}

/** "Tester tout le chapitre / le thème": resumes the stored test, or starts a new one, shuffled. */
function TestSessionScreen() {
  const { deckId = '', themeId } = useParams();
  const { catalog } = useAppData();
  const ids = useMemo(() => {
    const chapter = catalog.tree.flatMap((ue) => ue.chapters).find((ch) => ch.deck.id === deckId);
    const themes = chapter?.themes.filter((t) => !themeId || t.theme.id === themeId) ?? [];
    return themes.flatMap((t) => t.cards.map((c) => c.id));
  }, [catalog, deckId, themeId]);
  const [base] = useState<ChapterTest>(() => resumable(loadTest(deckId, themeId), ids) ?? newTest(ids, Math.random));
  if (base.ids.length === 0) return <Link className="back" to="/paquets">‹ Paquets</Link>;
  const queue = base.ids.filter((id) => !base.answers.some((a) => a.cardId === id));
  return <SessionScreen mode={{ kind: 'test', deckId, themeId, queue }} test={base} />;
}

const asTestAnswers = (session: Session) => session.answers.map((a) => ({ cardId: a.cardId, ok: a.grade !== 1 }));

function SessionScreen({ mode, test }: { mode: SessionMode; test?: ChapterTest }) {
  const data = useAppData();
  const navigate = useNavigate();
  const { session, rate, undo, preview, canUndo } = useSession(data, mode);
  const { requestSync } = useSync();

  // Sync at the end of a session (spec §4.5), and when leaving it early.
  const finished = session.current === null;
  useEffect(() => {
    if (finished) requestSync();
  }, [finished, requestSync]);
  useEffect(() => () => requestSync(), [requestSync]);
  // The answer is visible for one session state only: any answer or undo hides it again.
  const [revealedFor, setRevealedFor] = useState<typeof session | null>(null);
  const revealed = revealedFor === session;
  const reveal = () => setRevealedFor(session);
  const [draft, setDraft] = useState('');
  const [checks, setChecks] = useState<boolean[]>([false, false, false, false]);
  const [chosen, setChosen] = useState<number | null>(null);

  const cardId = session.current;
  const card = cardId ? data.catalog.cardsById.get(cardId) : undefined;
  const place = cardId ? data.catalog.placeOf.get(cardId) : undefined;
  const exit =
    mode.kind === 'daily' ? '/' : mode.kind === 'test' && !mode.themeId ? '/paquets' : `/paquets/${mode.deckId}/${mode.themeId}`;

  // A test keeps its progress on this device after every answer or undo, to be resumed later.
  const testNow = test ? withAnswers(test, asTestAnswers(session)) : null;
  const testDeck = mode.kind === 'test' ? mode.deckId : '';
  const testTheme = mode.kind === 'test' ? mode.themeId : undefined;
  useEffect(() => {
    if (testNow) saveTest(testDeck, testTheme, testNow);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session]);

  // Reset the case-study inputs and the qcm choice whenever the card on screen changes.
  useEffect(() => {
    setDraft('');
    setChecks([false, false, false, false]);
    setChosen(null);
  }, [session]);

  const choiceCount = card?.type === 'qcm' ? (card.choix?.length ?? 0) : 0;
  // A fresh order each time the card comes back, so the right answer's place is not memorised.
  const order = useMemo(() => (choiceCount ? choiceOrder(choiceCount, Math.random) : undefined), [session, choiceCount]);
  const choose = (i: number) => {
    setChosen(i);
    reveal();
  };
  /** A wrong qcm choice: the card is graded "À revoir", there is no self-rating to do. */
  const missed = card?.type === 'qcm' && chosen !== null && chosen !== card.bonne;

  const onRate = (grade: Grade) => void rate(grade);
  const onUndo = () => {
    if (!canUndo) return;
    void undo().then((restored) => restored && setRevealedFor(restored));
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT' || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Escape') return navigate(exit);
      if (e.key === 'z' || e.key === 'Z') return onUndo();
      if (!cardId) return;
      if (card?.type === 'qcm' && !revealed) {
        const pos = 'abcde'.indexOf(e.key.toLowerCase());
        const i = order?.[pos];
        if (i !== undefined) choose(i);
        return;
      }
      if (!revealed && (e.key === ' ' || e.key === 'Enter')) {
        e.preventDefault();
        reveal();
        return;
      }
      if (revealed && missed && (e.key === ' ' || e.key === 'Enter' || e.key === '1')) return onRate(1);
      const button = BUTTONS.find((b) => b.key === e.key);
      if (revealed && button && !missed) onRate(button.grade);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!cardId && testNow && mode.kind === 'test') return <TestRecap test={testNow} deckId={mode.deckId} themeId={mode.themeId} exit={exit} />;
  if (!cardId) return <Recap session={session} exit={exit} empty={session.answers.length === 0} />;
  if (!card || !place) return null;

  const now = new Date();
  const next = revealed ? preview(cardId, now) : null;
  const isCas = card.type === 'cas';
  const isQcm = card.type === 'qcm';

  return (
    <div className="session">
      <header className="session-top">
        <Link className="icon-btn" to={exit} aria-label="Quitter la session">✕</Link>
        <span className="label">
          {testNow
            ? `${Math.min(testNow.answers.length + 1, testNow.ids.length)} / ${testNow.ids.length}`
            : `${remaining(session)} restante${remaining(session) > 1 ? 's' : ''}`}
        </span>
        <button className="icon-btn" onClick={onUndo} disabled={!canUndo} aria-label="Annuler la dernière note (Z)">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M9 14 4 9l5-5" />
            <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
          </svg>
        </button>
      </header>

      <main className="session-body">
        <CardView
          card={card}
          theme={place.theme}
          deckId={place.deck.id}
          showAnswer={revealed}
          onReveal={reveal}
          chosen={chosen}
          onChoose={choose}
          order={order}
        />

        {(isCas || card.type === 'ecriture') && !revealed && (
          <textarea
            className="draft"
            placeholder={isCas ? 'Ma réponse (facultatif) : problème, règle, application aux faits, conclusion' : 'Mon écriture (facultatif) : comptes au débit, comptes au crédit, montants'}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={4}
          />
        )}
        {card.type === 'ecriture' && revealed && draft.trim() && (
          <div className="panel cas-check">
            <div className="label">Ton écriture</div>
            <p className="cas-draft">{draft}</p>
          </div>
        )}
        {isCas && revealed && (
          <div className="panel cas-check">
            {draft.trim() && <p className="cas-draft">{draft}</p>}
            <div className="label">Ta réponse contenait…</div>
            <div className="chips">
              {CAS_GRID.map((item, i) => (
                <button
                  key={item}
                  className={`chip${checks[i] ? ' on' : ''}`}
                  aria-pressed={checks[i]}
                  onClick={() => setChecks((c) => c.map((v, j) => (j === i ? !v : v)))}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        )}
      </main>

      <footer className="session-actions">
        {isQcm && !revealed ? (
          <p className="qcm-hint muted">Choisis une réponse (touches A à {'ABCDE'[choiceCount - 1]})</p>
        ) : revealed && missed ? (
          <button className="primary" onClick={() => onRate(1)}>
            Raté : la carte revient bientôt · Continuer
          </button>
        ) : revealed && next ? (
          <div className="grades">
            {BUTTONS.map((b) => (
              <button key={b.grade} className={`grade ${b.tone}`} onClick={() => onRate(b.grade)}>
                <span className="grade-label">{b.label}</span>
                <span className="grade-interval">{formatInterval(now, next[b.grade].dueAt)}</span>
              </button>
            ))}
          </div>
        ) : (
          <button className="primary" onClick={reveal}>
            Voir la réponse
          </button>
        )}
      </footer>
    </div>
  );
}

function Recap({ session, exit, empty }: { session: Parameters<typeof recap>[0]; exit: string; empty: boolean }) {
  const r = recap(session);
  return (
    <main className="screen">
      <h1 className="screen-title">{empty ? 'Rien à réviser' : 'Session terminée'}</h1>
      {!empty && (
        <div className="panel recap">
          <div className="recap-item">
            <div className="label">Cartes vues</div>
            <div className="stat-value">{r.cards}</div>
          </div>
          <div className="recap-item">
            <div className="label">Réussite</div>
            <div className="stat-value">{Math.round(r.successRate * 100)} %</div>
          </div>
          <div className="recap-item">
            <div className="label">Temps</div>
            <div className="stat-value">{formatDuration(r.timeMs)}</div>
          </div>
        </div>
      )}
      <Link className="primary block" to={exit}>
        {exit === '/' ? 'Retour à l’accueil' : 'Retour au thème'}
      </Link>
    </main>
  );
}

/** End of a test: the score on the whole chapter or theme, the missed cards, and what to do next. */
function TestRecap({ test, deckId, themeId, exit }: { test: ChapterTest; deckId: string; themeId?: string; exit: string }) {
  const { catalog } = useAppData();
  const navigate = useNavigate();
  const { right, total, mistakes } = testScore(test);
  const pct = total ? Math.round((right / total) * 100) : 0;
  const chapter = catalog.tree.flatMap((ue) => ue.chapters).find((ch) => ch.deck.id === deckId);
  const theme = themeId ? chapter?.themes.find((t) => t.theme.id === themeId)?.theme : undefined;
  const path = `/test/${deckId}${themeId ? `/${themeId}` : ''}`;
  const restart = (ids: readonly string[]) => {
    saveTest(deckId, themeId, newTest(ids, Math.random));
    navigate(path);
  };
  return (
    <main className="screen">
      <header className="page-head">
        <p className="page-eyebrow">
          Test terminé · {chapter ? chapterLabel(chapter.deck.chapitre) : ''}{theme ? ` · ${theme.titre}` : ''}
        </p>
        <h1 className="page-title">{right} / {total}</h1>
      </header>
      <div className="panel test-score">
        <div className="test-bar" aria-hidden="true"><span style={{ width: `${pct}%` }} /></div>
        <p>
          <b>{pct} %</b> de bonnes réponses.{' '}
          {mistakes.length === 0
            ? 'Aucune ratée : bravo.'
            : `Les ${mistakes.length} ratée${mistakes.length > 1 ? 's' : ''} reviendront dans tes prochaines révisions.`}
        </p>
      </div>
      {mistakes.length > 0 && (
        <>
          <button type="button" className="primary block" onClick={() => restart(mistakes)}>
            Refaire les {mistakes.length} ratée{mistakes.length > 1 ? 's' : ''}
          </button>
          <h2 className="section-title">À retravailler</h2>
          <ul className="rows panel">
            {mistakes.map((id) => (
              <li key={id}>
                <Link className="row card-row" to={`/carte/${encodeURIComponent(id)}`}>
                  <span className="row-main"><span className="card-row-q">{catalog.cardsById.get(id)?.question}</span></span>
                  <span className="chevron" aria-hidden="true">›</span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
      <button
        type="button"
        className="secondary block"
        onClick={() => {
          clearTest(deckId, themeId);
          navigate(path);
        }}
      >
        Refaire tout le test
      </button>
      <Link className="secondary block" to={exit}>Terminer</Link>
    </main>
  );
}
