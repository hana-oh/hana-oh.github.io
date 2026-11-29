import React from 'react';
import { Link } from 'react-router-dom';
import home from '../content/home.json';
import activities from '../content/activities.json';
import PlainField from './PlainField';
import RichField from './RichField';
import HomeIcon from './HomeIcon';

// News items live in src/content/home.json; under `npm start` the date, title,
// and text are editable in place.
const NewsSection: React.FC = () => (
  <section id="news" className="home-sec" data-analytics-section="home_news">
    <h2 className="home-sec__heading">News</h2>
    <ul className="home-news">
      {home.news.map((item, i) => (
        <li key={i} className="home-news__item">
          <HomeIcon name={item.icon} className="home-news__icon" />
          <div className="home-news__body">
            <PlainField className="home-news__date" file="home" id={`news.${i}`} field="date" value={item.date} />
            <PlainField as="p" className="home-news__title" file="home" id={`news.${i}`} field="title" value={item.title} />
            <RichField
              store="home"
              storeKey={`news.${i}`}
              html={item.html}
              uploadDir="home"
              className="home-news__text"
              placement="news"
            />
          </div>
        </li>
      ))}
    </ul>
  </section>
);

// Honors shown before "All" expands the list.
const HONORS_SHOWN = 3;

// Short lists beside the news: upcoming talks, honors, activities, education.
export const SideSections: React.FC = () => {
  const [allHonors, setAllHonors] = React.useState(false);
  const honors = allHonors ? home.honors : home.honors.slice(0, HONORS_SHOWN);
  const upcoming = home.upcoming as { date: string; icon: string; text: string }[];
  return (
    <>
      {upcoming.length > 0 && (
        <section className="home-sec" data-analytics-section="home_upcoming">
          <h2 className="home-sec__heading">Upcoming</h2>
          <ul className="home-side-list">
            {upcoming.map(item => (
              <li key={item.text}>
                <HomeIcon name={item.icon} className="home-side-list__icon" />
                <span>
                  <span className="home-side-list__date">{item.date}</span>
                  {item.text}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section className="home-sec" data-analytics-section="home_honors">
        <div className="home-sec__head">
          <h2 className="home-sec__heading">Honors &amp; Awards</h2>
          {home.honors.length > HONORS_SHOWN && (
            <button
              type="button"
              className="home-sec__more home-sec__more--button"
              aria-expanded={allHonors}
              onClick={() => setAllHonors(v => !v)}
              data-analytics-event="nav_click"
              data-analytics-label={allHonors ? 'Fewer honors' : 'All honors'}
              data-analytics-placement="home_honors"
            >
              {allHonors ? 'Less' : `All (${home.honors.length})`}
            </button>
          )}
        </div>
        <ul className="home-side-list">
          {honors.map(item => (
            <li key={item.text}>
              <HomeIcon name="award" className="home-side-list__icon" />
              <span>
                <span className="home-side-list__date">{item.year}</span>
                {item.text}
              </span>
            </li>
          ))}
        </ul>
      </section>
      <section className="home-sec" data-analytics-section="home_activities">
        <div className="home-sec__head">
          <h2 className="home-sec__heading">Activities</h2>
          <Link to="/extracurricular-activities" className="home-sec__more" data-analytics-event="nav_click" data-analytics-label="All activities" data-analytics-placement="home_activities">
            All &rarr;
          </Link>
        </div>
        <ul className="home-side-list">
          {activities.slice(0, 3).map(item => (
            <li key={item.id}>
              <HomeIcon name="activity" className="home-side-list__icon" />
              <span>
                <span className="home-side-list__date">{item.date}</span>
                <Link to={`/extracurricular-activities#${item.id}`} className="home-side-list__link">{item.title}</Link>
              </span>
            </li>
          ))}
        </ul>
      </section>
      <section className="home-sec" data-analytics-section="home_education">
        <h2 className="home-sec__heading">Education</h2>
        <ul className="home-side-list">
          {home.education.map(item => (
            <li key={item.degree}>
              <HomeIcon name="graduate-school" className="home-side-list__icon" />
              <span>
                <span className="home-side-list__date">{item.years}</span>
                {item.degree}
                <span className="home-side-list__sub">{item.school}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
};

export default NewsSection;
