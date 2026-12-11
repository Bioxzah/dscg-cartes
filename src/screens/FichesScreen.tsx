import { chapterLabel } from '../cards/catalog.ts';
import { Link, useSearchParams } from 'react-router-dom';
import { useAppData } from '../data/AppData.tsx';
import { PageHeader } from '../components/PageHeader.tsx';
import { ueLabel, ueStyle } from '../components/ueColor.ts';
import { exosUrl, flashUrl, hasFiche } from '../fiches/fiches.ts';
import { ficheShelves } from '../fiches/library.ts';

type View = 'cours' | 'exercices';
const VIEWS: { value: View; label: string }[] = [
  { value: 'cours', label: 'Cours' },
  { value: 'exercices', label: 'Exercices' },
];
const hasExos = (deckId: string) => exosUrl(deckId) !== undefined;

/** The course fiches and, in a second view, the teacher's exercises with their corrigés: never mixed. */
export function FichesScreen() {
  const { catalog } = useAppData();
  const [params, setParams] = useSearchParams();
  const view: View = params.get('vue') === 'exercices' ? 'exercices' : 'cours';
  const exos = view === 'exercices';
  const shelves = ficheShelves(catalog.tree, exos ? hasExos : hasFiche);

  return (
    <main className="screen">
      <PageHeader eyebrow="À relire" title="Fiches" />
      <div className="segmented fiches-view" role="radiogroup" aria-label="Fiches de cours ou exercices">
        {VIEWS.map((v) => (
          <button
            key={v.value}
            type="button"
            role="radio"
            aria-checked={view === v.value}
            className={view === v.value ? 'on' : undefined}
            onClick={() => setParams(v.value === 'cours' ? {} : { vue: v.value }, { replace: true })}
          >
            {v.label}
          </button>
        ))}
      </div>
      {shelves.length === 0 && (
        <p className="muted">
          {exos ? 'Les exercices corrigés apparaîtront ici, chapitre par chapitre.' : 'Les fiches de révision apparaîtront ici avec leurs chapitres.'}
        </p>
      )}
      {shelves.map((shelf) => (
        <section key={shelf.ue} className="ue" style={ueStyle(catalog.tree, shelf.ue)}>
          <div className="ue-head plain">
            <span className="ue-tag">{ueLabel(shelf.ue)}</span>
            <h2>{shelf.ueTitre}</h2>
          </div>
          {shelf.groups.map((group) => (
            <div key={group.partie ?? ''} className="fiche-group">
              {group.partie && <h3 className="label fiche-group-title">{group.partie}</h3>}
              <ul className="panel rows fiche-list">
                {group.fiches.map((f) => (
                  <li key={f.deckId} className="row-split">
                    <Link className="row" to={exos ? `/fiches/${f.deckId}/exos` : `/fiches/${f.deckId}`}>
                      <span className="fiche-badge" aria-hidden="true">{f.chapitre < 0 ? '★' : f.chapitre}</span>
                      <span className="row-main">
                        <span className="label">{chapterLabel(f.chapitre)}{exos ? ' · Exercices' : ''}</span>
                        <span className="row-title">{f.titre}</span>
                      </span>
                      <span className="chevron" aria-hidden="true">›</span>
                    </Link>
                    {!exos && flashUrl(f.deckId) && (
                      <Link className="flash-btn" to={`/fiches/${f.deckId}/flash`} aria-label={`Fiche flash : ${f.titre}`}>
                        <span aria-hidden="true">⚡</span>Flash
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      ))}
    </main>
  );
}
