import { Link } from 'react-router-dom';
import { resumable } from '../scheduler/chapterTest.ts';
import { loadTest } from '../data/testStore.ts';

/** Link to test every card of a chapter or a theme, or to resume the test in progress. */
export function TestEntry({
  deckId,
  themeId,
  cardIds,
  what,
  variant = 'row',
}: {
  deckId: string;
  themeId?: string;
  cardIds: readonly string[];
  what: 'chapitre' | 'thème';
  variant?: 'row' | 'hero';
}) {
  if (cardIds.length === 0) return null;
  const inProgress = resumable(loadTest(deckId, themeId), cardIds);
  const to = `/test/${deckId}${themeId ? `/${themeId}` : ''}`;
  const title = inProgress ? 'Reprendre le test' : `Tester tout le ${what}`;
  const detail = inProgress
    ? `${inProgress.answers.length} / ${inProgress.ids.length} cartes faites`
    : `${cardIds.length} carte${cardIds.length > 1 ? 's' : ''}, mélangées, avec un score`;
  if (variant === 'hero') {
    return (
      <Link className="theme-hero-go" to={to}>
        <span>{title} <span className="hero-detail">· {detail}</span></span> <span aria-hidden="true">→</span>
      </Link>
    );
  }
  return (
    <Link className="row quiz-row test-row" to={to}>
      <span className="quiz-icon" aria-hidden="true">✓</span>
      <span className="row-main">
        <span className="row-title">{title}</span>
        <span className="mastery">{detail}</span>
      </span>
      <span className="chevron" aria-hidden="true">›</span>
    </Link>
  );
}
