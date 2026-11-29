import React from 'react';

// The one figure a paper or project page shows beside its summary, with a
// detailed caption. Clicking it opens the full-size image.
export interface OverviewFigureData {
  src: string;
  alt: string;
  caption?: string;
}

const OverviewFigure: React.FC<{ figure: OverviewFigureData; itemId: string; placement: string }> = ({ figure, itemId, placement }) => (
  <figure className="paper-overview__figure">
    <a
      href={figure.src}
      target="_blank"
      rel="noopener noreferrer"
      data-analytics-event="figure_open"
      data-analytics-item-id={itemId}
      data-analytics-placement={placement}
    >
      <img src={figure.src} alt={figure.alt} />
    </a>
    {figure.caption && <figcaption>{figure.caption}</figcaption>}
  </figure>
);

export default OverviewFigure;
