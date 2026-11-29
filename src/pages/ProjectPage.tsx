import React from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import PlainField from '../newui/PlainField';
import OverviewFigure, { type OverviewFigureData } from '../newui/OverviewFigure';
import {
  getProjectBySlug,
  projects,
  type Project,
} from '../components/data/projectData';
import '../newui/newPortfolio.css';

// Like the paper pages: a short overview and contributions beside one main
// figure (project.image) with its detailed caption, then the demo video.
function mainFigure(project: Project): OverviewFigureData | null {
  const blocks = project.storyBlocks ?? [];
  const figures = blocks.flatMap(b => (b.type === 'figure' ? [b.figure] : b.type === 'figure-row' ? b.figures : []));
  const src = project.image ?? figures[0]?.src;
  if (!src) return null;
  const block = figures.find(f => f.src === src);
  const caption = project.figureCaption ?? block?.caption;
  return { src, alt: block?.alt ?? caption ?? project.title, caption };
}

const demoVideo = (project: Project) => {
  for (const b of project.storyBlocks ?? []) if (b.type === 'video') return b.video;
  return undefined;
};

const ProjectPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const project = getProjectBySlug(slug || '');

  // Before paint, so the page never shows at the previous scroll position.
  React.useLayoutEffect(() => {
    // Jump, don't animate: html has scroll-behavior: smooth.
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  }, [slug]);

  React.useEffect(() => {
    if (!project) navigate('/');
  }, [project, navigate]);

  if (!project) return null;

  const others = projects.filter(p => p.slug !== project.slug);
  const figure = mainFigure(project);
  const video = demoVideo(project);

  return (
    <div>
      <div className="page page--publication page--project page--paper page--paper-concise">
        <Link
          to="/"
          className="essay-post__back"
          data-analytics-event="nav_click"
          data-analytics-label="Back to home"
          data-analytics-placement="project_detail"
        >
          &larr; Home
        </Link>

        <header className="proj-hero" data-analytics-section="project_header">
          <PlainField as="h1" className="proj-hero__title" file="projects" id={project.slug} field="title" value={project.title} />
          {/* Timeline and links on one line so the story starts sooner. */}
          <p className="proj-hero__meta">
            {project.duration && (
              <PlainField file="projects" id={project.slug} field="duration" value={project.duration} />
            )}
            {project.links?.map((l) => (
              <React.Fragment key={l.label}>
                {project.duration ? ' · ' : ''}
                <a
                  href={l.url}
                  className="proj-hero__link"
                  target="_blank"
                  rel="noopener noreferrer"
                  data-analytics-event="external_link_click"
                  data-analytics-label={l.label}
                  data-analytics-destination={l.url}
                  data-analytics-item-id={project.slug}
                  data-analytics-item-name={project.title}
                  data-analytics-placement="project_detail"
                >
                  {l.label} ↗
                </a>
              </React.Fragment>
            ))}
          </p>
          <PlainField as="p" className="proj-hero__lede" file="projects" id={project.slug} field="tldr" value={project.tldr} />
        </header>

        <div className="paper-overview">
          <section className="paper-overview__text" data-analytics-section="project_overview">
            <h2 className="paper-section__title">Overview</h2>
            {project.narrative.split('\n\n').map((para, i) => (
              <p key={i} className="paper-abstract">{para}</p>
            ))}
            {project.contributions.length > 0 && (
              <>
                <h2 className="paper-section__title paper-section__title--sub">My contributions</h2>
                <ul className="paper-contribs">
                  {project.contributions.map((c, i) => <li key={i}>{c}</li>)}
                </ul>
              </>
            )}
          </section>
          {figure && <OverviewFigure figure={figure} itemId={project.slug} placement="project_detail" />}
        </div>

        {video && (
          <video className="paper-video" src={video.src} poster={video.poster} controls playsInline preload="metadata" />
        )}

        {others.length > 0 && (
          <section className="proj-others" data-analytics-section="project_related">
            <h2 className="proj-section-title">More projects</h2>
            <ul className="proj-cards">
              {others.map(p => (
                <li key={p.slug} className="proj-card">
                  <Link
                    to={`/projects/${p.slug}`}
                    className="proj-card__link"
                    data-analytics-event="project_open"
                    data-analytics-item-id={p.slug}
                    data-analytics-item-name={p.title}
                    data-analytics-placement="project_related"
                  >
                    {(p.thumb ?? p.image) && (
                      <span className="proj-card__media">
                        <img src={p.thumb ?? p.image} alt="" loading="lazy" />
                      </span>
                    )}
                    <span className="proj-card__body">
                      <span className="proj-card__title">{p.title}</span>
                      <span className="proj-card__tldr">{p.tldr}</span>
                      <span className="proj-card__meta">{p.duration}</span>
                    </span>
                  </Link>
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
            data-analytics-placement="project_detail_footer"
          >
            &larr; Back to Home
          </Link>
        </div>
      </div>
      <footer className="site-footer">
        <span>Hana Oh</span>
        <span>&copy; {new Date().getFullYear()}</span>
      </footer>
    </div>
  );
};

export default ProjectPage;
