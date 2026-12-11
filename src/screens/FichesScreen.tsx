import { chapterLabel } from '../cards/catalog.ts';
import { Link } from 'react-router-dom';
import { useAppData } from '../data/AppData.tsx';
import { PageHeader } from '../components/PageHeader.tsx';
import { ueLabel, ueStyle } from '../components/ueColor.ts';
import { flashUrl, hasFiche } from '../fiches/fiches.ts';
import { ficheShelves } from '../fiches/library.ts';

export function FichesScreen() {
  const { catalog } = useAppData();
  const shelves = ficheShelves(catalog.tree, hasFiche);

  return (
    <main className="screen">
      <PageHeader eyebrow="À relire" title="Fiches" />
      {shelves.length === 0 && <p className="muted">Les fiches de révision apparaîtront ici avec leurs chapitres.</p>}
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
                    <Link className="row" to={`/fiches/${f.deckId}`}>
                      <span className="fiche-badge" aria-hidden="true">{f.chapitre < 0 ? '★' : f.chapitre}</span>
                      <span className="row-main">
                        <span className="label">{chapterLabel(f.chapitre)}</span>
                        <span className="row-title">{f.titre}</span>
                      </span>
                      <span className="chevron" aria-hidden="true">›</span>
                    </Link>
                    {flashUrl(f.deckId) && (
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
