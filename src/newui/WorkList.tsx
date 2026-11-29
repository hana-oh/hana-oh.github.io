import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaBookmark, FaQuoteRight, FaLink, FaRegFilePdf, FaRegNewspaper, FaAward, FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import { publications, type Publication } from '../components/data/publicationsData';
import { projects } from '../components/data/projectData';
import AuthorList from './AuthorList';
import PlainField from './PlainField';
import RichField from './RichField';
import home from '../content/home.json';

// Publications and projects in one academic list format: a representative
// thumbnail on the left; title, authors or timeline, venue, and links on the
// right. Publications are listed on the homepage, projects on the projects page.

interface EntryProps {
  id: string;
  to: string;
  thumb?: string;
  title: string;
  kind: 'publication' | 'project';
  children: React.ReactNode;
}

const Entry: React.FC<EntryProps> = ({ id, to, thumb, title, kind, children }) => (
  <li className="work">
    <Link className="work__thumb" to={to} tabIndex={-1} aria-hidden="true">
      {thumb && <img src={thumb} alt="" loading="lazy" />}
    </Link>
    <div className="work__text">
      <Link
        className="work__title"
        to={to}
        data-analytics-event={`${kind}_open`}
        data-analytics-item-id={id}
        data-analytics-item-name={title}
        data-analytics-placement={`${kind}_list`}
      >
        {title}
      </Link>
      {children}
    </div>
  </li>
);

const LinkRow: React.FC<{ links?: { label: string; url: string }[]; itemId: string }> = ({ links, itemId }) => {
  if (!links || links.length === 0) return null;
  return (
    <span className="work__links">
      {links.map((l) => (
        <a
          key={l.label}
          href={l.url}
          target="_blank"
          rel="noopener noreferrer"
          data-analytics-event="external_link_click"
          data-analytics-label={l.label}
          data-analytics-destination={l.url}
          data-analytics-item-id={itemId}
        >
          {l.label}
        </a>
      ))}
    </span>
  );
};

// A muted clip in place of the teaser. It loops while on screen and pauses
// when scrolled away; with reduced motion it stays on the poster.
const CardVideo: React.FC<{ src: string; poster?: string }> = ({ src, poster }) => {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) video.play().catch(() => {});
      else video.pause();
    }, { threshold: 0.25 });
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return <video ref={ref} src={src} poster={poster} muted loop playsInline preload="auto" aria-hidden="true" />;
};

// abs and bib open inline below the entry; details goes to the paper's page.
const PublicationEntry: React.FC<{ pub: Publication }> = ({ pub }) => {
  const [open, setOpen] = useState<'abs' | 'bib' | null>(null);
  const toggle = (panel: 'abs' | 'bib') => setOpen((cur) => (cur === panel ? null : panel));
  const to = `/publications/${pub.slug}`;
  const pdf = pub.links?.find((l) => l.label === 'PDF');
  const doi = pub.links?.find((l) => l.label === 'DOI');
  const outbound = (l: { label: string; url: string }, icon: React.ReactNode) => (
    <a
      href={l.url}
      target="_blank"
      rel="noopener noreferrer"
      data-analytics-event="external_link_click"
      data-analytics-label={l.label}
      data-analytics-destination={l.url}
      data-analytics-item-id={pub.slug}
    >
      {icon} {l.label.toLowerCase()}
    </a>
  );

  return (
    <li className="work work--pub">
      <Link className="work__thumb-block" to={to} tabIndex={-1} aria-hidden="true">
        <span className="work__short">{pub.shortName}</span>
        {pub.cardVideo ? (
          <span className="work__thumb"><CardVideo src={pub.cardVideo} poster={pub.cardPoster} /></span>
        ) : pub.thumb && <span className="work__thumb"><img src={pub.thumb} alt="" loading="lazy" /></span>}
      </Link>
      <div className="work__text">
        <Link
          className="work__title"
          to={to}
          data-analytics-event="publication_open"
          data-analytics-item-id={pub.slug}
          data-analytics-item-name={pub.title}
          data-analytics-placement="publication_list"
        >
          {pub.title}
        </Link>
        <AuthorList className="work__authors" authors={pub.authors} coFirst={pub.coFirstAuthors} links={pub.authorLinks} />
        <span className="work__venue">
          {pub.venue}
          {pub.bestPaper && <span className="work__badge"><FaAward /> Best Paper</span>}
        </span>
        <PlainField as="p" className="work__tldr" file="publications" id={pub.slug} field="tldr" value={pub.tldr} />
        <span className="work__actions">
          <button type="button" aria-expanded={open === 'abs'} onClick={() => toggle('abs')}>
            <FaBookmark /> abs
          </button>
          <button type="button" aria-expanded={open === 'bib'} onClick={() => toggle('bib')}>
            <FaQuoteRight /> bib
          </button>
          {doi && outbound(doi, <FaLink />)}
          {pdf && outbound(pdf, <FaRegFilePdf />)}
          <Link
            to={to}
            data-analytics-event="publication_open"
            data-analytics-item-id={pub.slug}
            data-analytics-placement="publication_list_details"
          >
            <FaRegNewspaper /> details
          </Link>
        </span>
        {open === 'abs' && <p className="work__panel">{pub.abstract}</p>}
        {open === 'bib' && <pre className="work__panel work__panel--bib">{pub.bibtex}</pre>}
      </div>
    </li>
  );
};

export const PublicationList: React.FC<{ heading?: string }> = ({ heading = 'Publications' }) => (
  <section id="publications" className="work-section" data-analytics-section="publications">
    <h2 className="sec-heading">{heading}</h2>
    <ul className="work-list">
      {publications.map((pub) => <PublicationEntry key={pub.slug} pub={pub} />)}
    </ul>
    {publications.some((p) => p.coFirstAuthors?.length) && (
      <p className="work-note"><sup>*</sup> Equal contribution</p>
    )}
  </section>
);

// Homepage cards: a teaser on top; venue, award, title, authors, TL;DR, and
// keywords below. The whole card opens the paper page. Three across on desktop, stacked on phones.
const PublicationCard: React.FC<{ pub: Publication }> = ({ pub }) => {
  return (
    <li>
      <Link
        className="pub-card"
        to={`/publications/${pub.slug}`}
        data-analytics-event="publication_open"
        data-analytics-item-id={pub.slug}
        data-analytics-item-name={pub.title}
        data-analytics-placement="publication_cards"
      >
        <span className={`pub-card__thumb${pub.cardVideo ? ' pub-card__thumb--video' : ''}`}>
          {pub.cardVideo
            ? <CardVideo src={pub.cardVideo} poster={pub.cardPoster} />
            : pub.thumb && <img src={pub.thumb} alt="" loading="lazy" />}
        </span>
        <span className="pub-card__meta">
          <span className="pub-card__venue">{pub.venue}</span>
          {pub.bestPaper && <span className="pub-card__award">Best Paper</span>}
        </span>
        <span className="pub-card__title">{pub.title}</span>
        <AuthorList className="pub-card__authors" authors={pub.authors} coFirst={pub.coFirstAuthors} />
        <span className="pub-card__tldr">{pub.tldr}</span>
        {pub.keywords && (
          <span className="pub-card__tags">
            {pub.keywords.map((k) => <span key={k}>{k}</span>)}
          </span>
        )}
      </Link>
    </li>
  );
};

export const PublicationCards: React.FC = () => (
  <section id="publications" className="home-sec" data-analytics-section="publications">
    <h2 className="home-sec__heading">Research Highlights</h2>
    <RichField store="home" storeKey="researchIntro" html={home.researchIntro} uploadDir="home" className="home-sec__intro" placement="publication_cards" />
    <ul className="pub-cards">
      {publications.map((pub) => <PublicationCard key={pub.slug} pub={pub} />)}
    </ul>
    {publications.some((p) => p.coFirstAuthors?.length) && (
      <p className="work-note"><sup>*</sup> Equal contribution</p>
    )}
  </section>
);

// The homepage's last section: earlier projects in one row that scrolls
// sideways (swipe, trackpad, or the arrow buttons). Each card opens its page.
export const ProjectStrip: React.FC = () => {
  const row = useRef<HTMLUListElement>(null);
  const scrollBy = (dir: 1 | -1) => {
    const el = row.current;
    const card = el?.querySelector('li');
    if (el && card) el.scrollBy({ left: dir * (card.getBoundingClientRect().width + 16), behavior: 'smooth' });
  };

  return (
    <section id="projects" className="home-sec" data-analytics-section="projects">
      <div className="home-sec__head">
        <h2 className="home-sec__heading">Other Projects</h2>
        <span className="proj-strip__arrows">
          <button type="button" aria-label="Previous projects" onClick={() => scrollBy(-1)}><FaChevronLeft /></button>
          <button type="button" aria-label="More projects" onClick={() => scrollBy(1)}><FaChevronRight /></button>
        </span>
      </div>
      <ul className="proj-strip" ref={row}>
        {projects.map((project) => (
          <li key={project.slug}>
            <Link
              className="proj-strip__card"
              to={`/projects/${project.slug}`}
              data-analytics-event="project_open"
              data-analytics-item-id={project.slug}
              data-analytics-item-name={project.title}
              data-analytics-placement="project_strip"
            >
              <span className="proj-strip__thumb">
                <img src={project.thumb ?? project.image} alt="" loading="lazy" />
              </span>
              {project.duration && <span className="proj-strip__date">{project.duration}</span>}
              <span className="proj-strip__title">{project.title}</span>
              <span className="proj-strip__tldr">{project.tldr}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
};

export const ProjectList: React.FC<{ heading?: string | null }> = ({ heading = 'Projects' }) => (
  <section id="projects" className="work-section" data-analytics-section="projects">
    {heading && <h2 className="sec-heading">{heading}</h2>}
    <ul className="work-list">
      {projects.map((project) => (
        <Entry key={project.slug} id={project.slug} to={`/projects/${project.slug}`} thumb={project.thumb ?? project.image} title={project.title} kind="project">
          <PlainField className="work__summary" file="projects" id={project.slug} field="tldr" value={project.tldr} />
          {project.duration && <span className="work__venue"><em>{project.duration}</em></span>}
          <LinkRow links={project.links} itemId={project.slug} />
        </Entry>
      ))}
    </ul>
  </section>
);
