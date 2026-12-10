import { useState } from 'react';
import {
  worksCollections,
  worksFilterCategories,
  type WorksFilterCategory,
} from '../worksData';
import { Icon } from './Icon';

type WorksViewProps = {
  onOpenGallery: (key: string, index?: number) => void;
};

export function WorksView({ onOpenGallery }: WorksViewProps) {
  const [filter, setFilter] = useState<WorksFilterCategory>('All');

  const populatedCollections = Object.values(worksCollections).filter(col => col.items.length > 0);
  const visibleCollections = populatedCollections.filter(
    col => filter === 'All' || col.category === filter
  );

  return (
    <>
      <section className="intro tab-intro">
        <div className="eyebrow">
          <span /> WORKS &amp; VISUAL ARCHIVE
        </div>
        <h1>
          Figures, prototypes, and{' '}
          <span className="serif-word">trials.</span>
        </h1>
        <div className="intro-copy">
          <p>
            A visual index of finite element contours, CFD streamlines, simulation digital twins, and physical bench or field tests grouped by robot and engineering project.
          </p>
        </div>
      </section>

      <section className="content-section">
        <div className="section-heading">
          <div className="section-title">
            <span className="section-number">01</span>
            <h2>Project galleries</h2>
          </div>
          <span className="heading-note">Click any figure to open the lightbox.</span>
        </div>

        <div className="research-filters" aria-label="Filter works by project">
          {worksFilterCategories.map(category => (
            <button
              key={category}
              type="button"
              className={filter === category ? 'selected' : ''}
              onClick={() => setFilter(category)}
              aria-pressed={filter === category}
            >
              {category}
              {category === 'All' && (
                <span>{String(populatedCollections.length).padStart(2, '0')}</span>
              )}
            </button>
          ))}
        </div>

        <div className="works-groups">
          {visibleCollections.map(collection => (
            <article className="works-group" key={collection.key}>
              <div className="works-group-head">
                <div>
                  <h3>{collection.title}</h3>
                  <p>{collection.subtitle}</p>
                </div>
                <button
                  type="button"
                  className="card-action-btn"
                  onClick={() => onOpenGallery(collection.key, 0)}
                >
                  <Icon name="images" size={13} />
                  Open slideshow ({collection.items.length})
                </button>
              </div>

              <div className="works-thumb-grid">
                {collection.items.map((item, idx) => (
                  <button
                    key={item.src}
                    type="button"
                    className="works-thumb-btn"
                    onClick={() => onOpenGallery(collection.key, idx)}
                    aria-label={`View figure ${idx + 1}: ${item.caption}`}
                  >
                    <div className="works-thumb-media">
                      <img src={item.src} alt={item.alt} loading="lazy" />
                    </div>
                    <span className="works-thumb-caption">{item.caption}</span>
                  </button>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
