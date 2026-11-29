import React from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { BibtexBlock, PaperHero } from '../newui/PaperHero';
import AuthorList from '../newui/AuthorList';
import OverviewFigure, { type OverviewFigureData } from '../newui/OverviewFigure';
import {
  getPublicationBySlug,
  publications,
  type Publication,
} from '../components/data/publicationsData';
import '../newui/newPortfolio.css';



// The page shows one figure beside the abstract: the paper's main image
// (pub.image) with its detailed caption (pub.figureCaption).
function mainFigure(pub: Publication): OverviewFigureData | null {
  const blocks = pub.storyBlocks ?? [];
  const figures = blocks.flatMap(b => (b.type === 'figure' ? [b.figure] : b.type === 'figure-row' ? b.figures : []));
  const src = pub.image ?? figures[0]?.src;
  if (!src) return null;
  const block = figures.find(f => f.src === src);
  const caption = pub.figureCaption ?? block?.caption;
  return { src, alt: block?.alt ?? caption ?? pub.title, caption };
}

const PublicationPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const pub = getPublicationBySlug(slug || '');

  // Before paint, so the page never shows at the previous scroll position.
  React.useLayoutEffect(() => {
    // Jump, don't animate: html has scroll-behavior: smooth.
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  }, [slug]);

  if (!pub) {
    navigate('/');
    return null;
  }

  const others = publications.filter(p => p.slug !== pub.slug).slice(0, 2);
  const figure = mainFigure(pub);

  return (
    <div>
      <div className="page page--publication page--paper page--paper-concise">
        <Link
          to="/"
          className="essay-post__back"
          data-analytics-event="nav_click"
          data-analytics-label="Back to home"
          data-analytics-placement="publication_detail"
        >
          ← Home
        </Link>

        {/* No related blog post link while the blog is hidden. */}
        <PaperHero pub={pub} />

        <div className="paper-overview">
          <section className="paper-overview__text" data-analytics-section="publication_abstract">
            <h2 className="paper-section__title">Abstract</h2>
            <p className="paper-abstract">{pub.abstract}</p>
          </section>
          {figure && <OverviewFigure figure={figure} itemId={pub.slug} placement="publication_detail" />}
        </div>

        {pub.video && (
          <video className="paper-video" src={pub.video} poster={pub.cardPoster} controls playsInline preload="metadata" />
        )}

        <BibtexBlock bibtex={pub.bibtex} />

        {others.length > 0 && (
          <section className="pub-page__other" data-analytics-section="publication_related">
            <h2 className="sec-heading">Other Publications</h2>
            <ul className="pub-list">
              {others.map((p, i) => (
                <li key={p.slug} className="pub">
                  <span className="pub__num">[{publications.length - publications.indexOf(p)}]</span>
                  <div className="pub__body">
                    <p className="pub__title">
                      <Link
                        to={`/publications/${p.slug}`}
                        className="pub-page__title-link"
                        data-analytics-event="publication_open"
                        data-analytics-item-id={p.slug}
                        data-analytics-item-name={p.title}
                        data-analytics-placement="publication_related"
                      >
                        {p.title}
                      </Link>
                    </p>
                    <p className="pub__authors"><AuthorList authors={p.authors} coFirst={p.coFirstAuthors} links={p.authorLinks} /></p>
                    <div className="pub__meta">
                      <span className="pub__venue">{p.venue}</span>
                      {p.bestPaper && <span className="pub__best-paper">★ Best Paper</span>}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="essay-post__footer">
          <Link
            to="/"
            className="essay-post__back"
            data-analytics-event="nav_click"
            data-analytics-label="Back to home footer"
            data-analytics-placement="publication_detail_footer"
          >
            ← Back to Home
          </Link>
        </div>

      </div>
      <footer className="site-footer">
        <span>Hana Oh</span>
        <span>© {new Date().getFullYear()}</span>
      </footer>
    </div>
  );
};

export default PublicationPage;
