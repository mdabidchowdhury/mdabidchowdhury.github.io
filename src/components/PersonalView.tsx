import { personalProjects } from '../data';
import { getWorksItems } from '../worksData';
import { Icon } from './Icon';

type PersonalViewProps = {
  onOpenGallery: (key: string, index?: number) => void;
};

export function PersonalView({ onOpenGallery }: PersonalViewProps) {
  const collaborative = personalProjects.filter(p => p.group === 'collaborative');
  const solo = personalProjects.filter(p => p.group === 'solo');

  return (
    <>
      <section className="intro tab-intro">
        <div className="eyebrow">
          <span /> HARDWARE, FIRMWARE &amp; TOOLING
        </div>
        <h1>
          Collaborative builds and{' '}
          <span className="serif-word">side projects.</span>
        </h1>
        <div className="intro-copy">
          <p>
            Hands-on robotics club systems, custom KiCad PCBs, embedded edge ML experiments, and lightweight research utilities built outside formal lab papers.
          </p>
        </div>
      </section>

      <section className="content-section">
        <div className="section-heading">
          <div className="section-title">
            <span className="section-number">01</span>
            <h2>Collaborative robotics builds</h2>
          </div>
          <span className="heading-note">ROS 2 navigation &amp; competition hardware.</span>
        </div>

        <div className="project-grid project-grid--two">
          {collaborative.map(project => {
            const galleryItems = getWorksItems(project.worksKey);
            return (
              <article className="project-card" key={project.id}>
                {project.coverImage && (
                  <div className="project-media project-media--tall">
                    <img src={project.coverImage} alt={project.title} loading="lazy" />
                    {project.org && (
                      <span className="media-label">
                        <span />
                        {project.org.toUpperCase()}
                      </span>
                    )}
                    {galleryItems.length > 0 && project.worksKey && (
                      <button
                        type="button"
                        className="media-open"
                        aria-label={`Open Works gallery for ${project.title}`}
                        onClick={() => onOpenGallery(project.worksKey!, 0)}
                      >
                        <Icon name="images" size={14} />
                      </button>
                    )}
                  </div>
                )}
                <div className="project-content">
                  {project.org && <span className="project-year">{project.org}</span>}
                  <div className="project-title">
                    <h3>{project.title}</h3>
                  </div>
                  <p>{project.description}</p>
                  <div className="project-tags">
                    {project.tags.map(tag => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </div>
                  {galleryItems.length > 0 && project.worksKey && (
                    <div className="card-actions">
                      <button
                        type="button"
                        className="card-action-btn"
                        onClick={() => onOpenGallery(project.worksKey!, 0)}
                      >
                        <Icon name="images" size={12} />
                        Works ({galleryItems.length})
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="content-section">
        <div className="section-heading">
          <div className="section-title">
            <span className="section-number">02</span>
            <h2>Solo hardware &amp; software</h2>
          </div>
          <span className="heading-note">Embedded systems, PCBs, and open tools.</span>
        </div>

        <div className="solo-grid">
          {solo.map(project => {
            const galleryItems = getWorksItems(project.worksKey);
            const hasActions =
              Boolean(project.pageUrl) ||
              Boolean(project.linkUrl) ||
              Boolean(project.extraLinks?.length) ||
              galleryItems.length > 0;

            return (
              <article className="solo-card" key={project.id}>
                {project.coverImage && (
                  <button
                    type="button"
                    className={
                      project.coverFit === 'contain'
                        ? 'solo-media solo-media--contain'
                        : 'solo-media'
                    }
                    onClick={() => project.worksKey && onOpenGallery(project.worksKey, 0)}
                    aria-label={`Open Works gallery for ${project.title}`}
                  >
                    <img src={project.coverImage} alt={project.title} loading="lazy" />
                  </button>
                )}
                <div className="solo-card-head">
                  <h3>{project.title}</h3>
                  <span className="solo-badge">Solo build</span>
                </div>
                <p>{project.description}</p>
                <div className="project-tags">
                  {project.tags.map(tag => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
                {hasActions && (
                  <div className="card-actions">
                    {project.pageUrl && (
                      <a
                        className="card-action-btn"
                        href={project.pageUrl}
                      >
                        <Icon name="play" size={12} />
                        {project.pageLabel || 'Project Page'}
                        <Icon name="arrow" size={11} />
                      </a>
                    )}
                    {project.linkUrl && (
                      <a
                        className="card-action-btn"
                        href={project.linkUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <Icon name="github" size={12} />
                        {project.linkLabel || 'Repository'}
                        <Icon name="arrow" size={11} />
                      </a>
                    )}
                    {project.extraLinks?.map(link => (
                      <a
                        key={link.url}
                        className="card-action-btn"
                        href={link.url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <Icon name="link" size={12} />
                        {link.label}
                        <Icon name="arrow" size={11} />
                      </a>
                    ))}
                    {galleryItems.length > 0 && project.worksKey && (
                      <button
                        type="button"
                        className="card-action-btn"
                        onClick={() => onOpenGallery(project.worksKey!, 0)}
                      >
                        <Icon name="images" size={12} />
                        Works ({galleryItems.length})
                      </button>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}
