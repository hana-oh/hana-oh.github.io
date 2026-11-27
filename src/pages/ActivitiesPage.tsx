import React from 'react';
import { Link } from 'react-router-dom';
import activities from '../content/activities.json';
import '../newui/newPortfolio.css';

// Entries live in src/content/activities.json, newest first. Photo paths are
// relative to public/ (e.g. "/pictures/activities/ace/1.jpg"); w and h are the
// photo's pixel size, used to lay each entry's photos out in one even row.

interface Photo { src: string; w: number; h: number }
interface Activity {
  id: string;
  title: string;
  url?: string; // official page; the title links to it
  role?: string;
  org?: string;
  date: string;
  description: string;
  highlights?: string[];
  links?: { label: string; url: string }[];
  photos?: Photo[];
}

const BASE = process.env.PUBLIC_URL;
const items = activities as Activity[];
const src = (path: string) => (path.startsWith('/') ? `${BASE}${path}` : path);

// Every entry's photos share one height; a row that runs past the page width
// wraps onto the next line.
const ROW_HEIGHT = 150;
const ROW_HEIGHT_NARROW = 100; // below 600px wide
const rowHeight = (width: number) => (width && width < 600 ? ROW_HEIGHT_NARROW : ROW_HEIGHT);

const ActivityLink: React.FC<{ label: string; url: string; id: string }> = ({ label, url, id }) =>
  url.startsWith('/') ? (
    <Link to={url} className="proj-hero__link" data-analytics-event="nav_click" data-analytics-label={label} data-analytics-item-id={id} data-analytics-placement="activities">
      {label} &rarr;
    </Link>
  ) : (
    <a href={url} className="proj-hero__link" target="_blank" rel="noopener noreferrer" data-analytics-event="external_link_click" data-analytics-label={label} data-analytics-destination={url} data-analytics-item-id={id} data-analytics-placement="activities">
      {label} ↗
    </a>
  );

const ActivitiesPage: React.FC = () => {
  const [open, setOpen] = React.useState<{ photo: Photo; title: string } | null>(null);
  const listRef = React.useRef<HTMLOListElement>(null);
  const [listWidth, setListWidth] = React.useState(0);
  const height = rowHeight(listWidth);

  React.useLayoutEffect(() => {
    const el = listRef.current;
    if (!el) return undefined;
    const measure = () => setListWidth(el.clientWidth);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Open at the top, or at the entry named in the URL hash (links from home).
  React.useLayoutEffect(() => {
    const target = window.location.hash ? document.getElementById(decodeURIComponent(window.location.hash.slice(1))) : null;
    if (target) target.scrollIntoView({ behavior: 'instant' as ScrollBehavior, block: 'start' });
    else window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  React.useEffect(() => {
    if (!open) return undefined;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <div>
      <div className="page page--publication page--project page--activities page--paper">
        <nav className="acts-nav" aria-label="Site">
          <Link to="/" className="acts-nav__name" data-analytics-event="nav_click" data-analytics-label="Hana Oh" data-analytics-placement="activities_nav">
            Hana Oh
          </Link>
        </nav>

        <header className="proj-hero">
          <h1 className="proj-hero__title">Extracurricular Activities</h1>
        </header>

        <ol className="acts" ref={listRef}>
          {items.map(a => (
            <li key={a.id} id={a.id} className="act" data-analytics-section={`activity_${a.id}`}>
              <div className="act__head">
                <h2 className="act__title">
                  {a.url ? (
                    <a href={a.url} className="act__title-link" target="_blank" rel="noopener noreferrer" data-analytics-event="external_link_click" data-analytics-label={a.title} data-analytics-destination={a.url} data-analytics-item-id={a.id} data-analytics-placement="activities">
                      {a.title}
                    </a>
                  ) : a.title}
                  {a.role && <span className="act__role">, {a.role}</span>}
                </h2>
                <span className="act__date">{a.date}</span>
              </div>
              {(a.org || a.highlights?.length) && (
                <p className="act__org">
                  {a.org}
                  {a.highlights?.map(h => (
                    <React.Fragment key={h}>
                      {a.org ? ' · ' : ''}<span className="act__highlight">{h}</span>
                    </React.Fragment>
                  ))}
                </p>
              )}
              <p className="act__desc">{a.description}</p>
              {a.links && a.links.length > 0 && (
                <p className="act__links">
                  {a.links.map((l, i) => (
                    <React.Fragment key={l.label}>
                      {i > 0 && <span className="act__sep"> · </span>}
                      <ActivityLink {...l} id={a.id} />
                    </React.Fragment>
                  ))}
                </p>
              )}
              {a.photos && a.photos.length > 0 && (
                <ul className="act__photos">
                  {a.photos.map(p => {
                    const ratio = p.w / p.h;
                    return (
                      <li key={p.src} style={{ width: `${Math.floor(ratio * height)}px`, height: `${height}px` }}>
                        <button type="button" className="act__photo" onClick={() => setOpen({ photo: p, title: a.title })} aria-label={`Enlarge photo: ${a.title}`}>
                          <img src={src(p.src)} alt={a.title} width={p.w} height={p.h} decoding="async" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </li>
          ))}
        </ol>

        <div className="essay-post__footer">
          <Link to="/" className="essay-post__back" data-analytics-event="nav_click" data-analytics-label="Back to home footer" data-analytics-placement="activities_footer">
            &larr; Back to Home
          </Link>
        </div>
      </div>
      <footer className="site-footer">
        <span>Hana Oh</span>
        <span>&copy; {new Date().getFullYear()}</span>
      </footer>

      {open && (
        <div className="act-lightbox" role="dialog" aria-modal="true" onClick={() => setOpen(null)}>
          <button type="button" className="act-lightbox__close" aria-label="Close" onClick={() => setOpen(null)}>&times;</button>
          <figure onClick={e => e.stopPropagation()}>
            <img src={src(open.photo.src)} alt={open.title} />
          </figure>
        </div>
      )}
    </div>
  );
};

export default ActivitiesPage;
