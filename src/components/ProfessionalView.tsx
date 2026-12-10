import { professionalProjects, profile } from '../data';
import { getWorksItems } from '../worksData';
import { Icon } from './Icon';

export type AppTab = 'research' | 'professional' | 'personal' | 'works';

type ProfessionalViewProps = {
  onNavigateTab: (tab: AppTab) => void;
  onOpenGallery: (key: string, index?: number) => void;
};

export function ProfessionalView({ onNavigateTab, onOpenGallery }: ProfessionalViewProps) {
  return (
    <>
      <section className="intro tab-intro">
        <div className="eyebrow">
          <span /> APPLIED &amp; INDUSTRY ENGINEERING
        </div>
        <h1>
          Engineering systems built for{' '}
          <span className="serif-word">deployment.</span>
        </h1>
        <div className="intro-copy">
          <p>
            Industry contracting and applied research roles spanning UAV hardware integration, flight control tuning, multiphysics simulation, and empirical bench validation.
          </p>
        </div>
      </section>

      <section className="content-section">
        <div className="section-heading">
          <div className="section-title">
            <span className="section-number">01</span>
            <h2>Industry &amp; applied roles</h2>
          </div>
          <span className="heading-note">Contractual &amp; lab engineering experience.</span>
        </div>

        <div className="timeline">
          {professionalProjects.map(item => {
            const galleryItems = getWorksItems(item.worksKey);
            const hasActions = Boolean(item.crossRefTab) || galleryItems.length > 0;

            return (
              <article className="timeline-item" key={item.id}>
                <div className="timeline-date">
                  {item.date}
                  {item.current && <span className="current-label">Current</span>}
                </div>
                <div className="timeline-content">
                  <h3>{item.title}</h3>
                  <p className="organization">{item.org}</p>
                  <p className="timeline-meta">{item.detail}</p>
                  <p className="timeline-description">{item.description}</p>
                  {item.note && <p className="timeline-note">{item.note}</p>}

                  {item.image && (
                    <button
                      type="button"
                      className="prof-media-btn"
                      onClick={() => item.worksKey && onOpenGallery(item.worksKey, 0)}
                      aria-label={`Open Works gallery for ${item.title}`}
                    >
                      <img
                        src={item.image}
                        alt={item.imageAlt || item.title}
                        loading="lazy"
                      />
                    </button>
                  )}

                  <div className="project-tags">
                    {item.tags.map(tag => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </div>

                  {hasActions && (
                    <div className="card-actions">
                      {galleryItems.length > 0 && item.worksKey && (
                        <button
                          type="button"
                          className="card-action-btn"
                          onClick={() => onOpenGallery(item.worksKey!, 0)}
                        >
                          <Icon name="images" size={12} />
                          Works ({galleryItems.length})
                        </button>
                      )}
                      {item.crossRefTab && (
                        <button
                          type="button"
                          className="card-action-btn"
                          onClick={() => onNavigateTab(item.crossRefTab!)}
                        >
                          View academic research &amp; publications
                          <Icon name="arrow" size={12} />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="contact-panel">
        <div className="eyebrow">AVAILABLE FOR ENGINEERING &amp; R&amp;D ROLES</div>
        <h2>
          Open to robotics &amp; hardware <span className="serif-word">teams.</span>
        </h2>
        <p>
          Looking for UAV, mechatronics, embedded ML, or simulation engineering roles.
          <br />
          Reach out directly for project inquiries or my full CV.
        </p>
        <a href={`mailto:${profile.email}?subject=Engineering%20opportunity`}>
          Get in touch <Icon name="arrow" size={16} />
        </a>
      </section>
    </>
  );
}
