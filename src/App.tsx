import { useEffect, useRef, useState } from 'react';
import {
  achievements,
  education,
  experience,
  profile,
  projects,
  publications,
  skillGroups,
  type Project,
  type Publication,
} from './data';
import { getWorksItems, worksCollections } from './worksData';
import { Icon, type IconName } from './components/Icon';
import { WorksLightbox } from './components/WorksLightbox';
import { WorksView } from './components/WorksView';
import { ProfessionalView, type AppTab } from './components/ProfessionalView';
import { PersonalView } from './components/PersonalView';

const RESEARCH_SECTIONS = [
  { id: 'about', label: 'About' },
  { id: 'research', label: 'Research' },
  { id: 'publications', label: 'Publications' },
  { id: 'education', label: 'Education' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'achievements', label: 'Achievements' },
];

const NAV_TABS: { id: AppTab; label: string; hash: string }[] = [
  { id: 'research', label: 'Research', hash: '#research' },
  { id: 'professional', label: 'Professional', hash: '#professional' },
  { id: 'personal', label: 'Personal', hash: '#personal' },
  { id: 'works', label: 'Works', hash: '#works' },
];

const RESEARCH_CATEGORIES = [
  'All projects',
  'Aerial Robotics',
  'Field Robotics',
  'Underwater Robotics',
  'FEA & Multiphysics',
];

type Modal =
  | { type: 'project'; project: Project }
  | { type: 'publication' | 'bibtex' | 'doi'; publication: Publication }
  | null;

type LightboxState = {
  key: string;
  index: number;
} | null;

function isValidExternalUrl(url?: string): url is string {
  return Boolean(url && !url.startsWith('#TODO_'));
}

function resolveTabFromHash(hash: string): AppTab {
  if (hash === '#professional') return 'professional';
  if (hash === '#personal') return 'personal';
  if (hash === '#works') return 'works';
  return 'research';
}

function PointCloud({ large = false }: { large?: boolean }) {
  const points = Array.from({ length: 1100 }, (_, i) => {
    const r = (Math.sin(i * 127.1 + 311.7) * 43758.5453) % 1;
    const x = Math.abs(r) * 400;
    const z = Math.abs((Math.sin(i * 53.13) * 31.7) % 1);
    const building = (x > 65 && x < 145) || (x > 245 && x < 345);
    const y = building ? 37 + z * 135 : 118 + z * 75;
    const perspective = (x - 200) * (y / 230);
    return (
      <circle
        key={i}
        cx={200 + perspective}
        cy={y}
        r={i % 9 === 0 ? 1.2 : 0.7}
        fill={y > 147 ? '#d39858' : x > 200 ? '#80bca0' : '#7c9fa6'}
        opacity={0.35 + z * 0.6}
      />
    );
  });
  return (
    <svg
      className={`point-cloud ${large ? 'large' : ''}`}
      viewBox="0 0 400 220"
      role="img"
      aria-label="Illustrative procedural graphic representing simulation data"
    >
      <defs>
        <radialGradient id="cloud-bg">
          <stop stopColor="#34433e" />
          <stop offset="1" stopColor="#172521" />
        </radialGradient>
      </defs>
      <rect width="400" height="220" fill="url(#cloud-bg)" />
      <g stroke="#7d9387" strokeWidth=".4" opacity=".14">
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} d={`M${i * 65 - 150} 220 200 85 M0 ${115 + i * 13}H400`} />
        ))}
      </g>
      {points}
      <path d="M195 203c-6-28 7-28 2-50s-12-20-3-45" fill="none" stroke="#e8bc6d" strokeWidth="1.3" />
      <circle cx="194" cy="108" r="3" fill="#f1c46d" />
      <text x="17" y="22" fill="#c4d4ca" fontSize="8" fontFamily="monospace" letterSpacing="1.4">
        SIMULATION / CFD DATA
      </text>
      <g transform="translate(360 185)" strokeWidth="1.5">
        <path d="M0 12V-7" stroke="#8cafb9" />
        <path d="M0 12h18" stroke="#d8a38c" />
        <path d="M0 12-10 20" stroke="#8fbc8f" />
      </g>
    </svg>
  );
}

function ProjectMedia({ project }: { project: Project }) {
  if (project.video) {
    return (
      <video
        src={project.video}
        poster={project.image}
        autoPlay
        loop
        muted
        playsInline
        controls
        aria-label={`${project.title} demonstration`}
      />
    );
  }
  if (project.image) {
    return <img src={project.image} alt={project.title} loading="lazy" />;
  }
  return <PointCloud />;
}

function SectionHeading({
  number,
  title,
  children,
}: {
  number: string;
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="section-heading">
      <div className="section-title">
        <span className="section-number">{number}</span>
        <h2>{title}</h2>
      </div>
      {children}
    </div>
  );
}

export default function App() {
  const [tab, setTab] = useState<AppTab>(() => resolveTabFromHash(window.location.hash));
  const [menuOpen, setMenuOpen] = useState(false);
  const [filter, setFilter] = useState('All projects');
  const [showAllPublications, setShowAllPublications] = useState(false);
  const [modal, setModal] = useState<Modal>(null);
  const [lightbox, setLightbox] = useState<LightboxState>(null);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState('');
  const [portrait, setPortrait] = useState(() => {
    try {
      return localStorage.getItem('portfolio-photo') || profile.image;
    } catch {
      return profile.image;
    }
  });

  const photoInput = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onHashChange = () => {
      setTab(resolveTabFromHash(window.location.hash));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    const closeOutside = (event: PointerEvent) => {
      if (event.target instanceof Element && !event.target.closest('.site-header')) {
        setMenuOpen(false);
      }
    };
    const desktop = window.matchMedia('(min-width: 681px)');
    const closeOnDesktop = () => {
      if (desktop.matches) setMenuOpen(false);
    };
    document.addEventListener('keydown', closeOnEscape);
    document.addEventListener('pointerdown', closeOutside);
    desktop.addEventListener('change', closeOnDesktop);
    return () => {
      document.removeEventListener('keydown', closeOnEscape);
      document.removeEventListener('pointerdown', closeOutside);
      desktop.removeEventListener('change', closeOnDesktop);
    };
  }, [menuOpen]);

  useEffect(() => {
    if (modal) {
      dialogRef.current?.showModal();
      document.body.style.overflow = 'hidden';
    } else {
      dialogRef.current?.close();
      if (!lightbox) document.body.style.overflow = '';
    }
    setCopied(false);
    return () => {
      if (!lightbox) document.body.style.overflow = '';
    };
  }, [modal, lightbox]);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(''), 5000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  function navigateToTab(nextTab: AppTab, anchorId?: string) {
    setTab(nextTab);
    setMenuOpen(false);

    if (nextTab === 'research' && anchorId) {
      window.history.replaceState(null, '', `#${anchorId}`);
      requestAnimationFrame(() => {
        document.getElementById(anchorId)?.scrollIntoView({ behavior: 'smooth' });
      });
      return;
    }

    const nextHash = nextTab === 'research' ? '#about' : `#${nextTab}`;
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, '', nextHash);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openGallery(key: string, index = 0) {
    const items = getWorksItems(key);
    if (items.length === 0) return;
    setModal(null);
    setLightbox({ key, index });
  }

  async function copyCitation(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setToast('Copy unavailable. Please select and copy the citation text.');
    }
  }

  function uploadPhoto(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setToast('Please choose a JPG, PNG, or WebP image.');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setToast('Please choose an image smaller than 3 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result);
      setPortrait(result);
      try {
        localStorage.setItem('portfolio-photo', result);
      } catch {
        /* Preview still works without storage. */
      }
      setToast('Photo preview updated on this browser. Set profile.image in src/data.ts to publish it.');
    };
    reader.readAsDataURL(file);
  }

  const activeLightboxCollection = lightbox ? worksCollections[lightbox.key] ?? null : null;

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <header className="site-header">
        <div className="header-inner">
          <a
            className="wordmark"
            href="#about"
            aria-label="Md. Abid Chowdhury home"
            onClick={event => {
              event.preventDefault();
              navigateToTab('research', 'about');
            }}
          >
            ac<span>.</span>
          </a>

          <nav
            id="main-navigation"
            className={menuOpen ? 'navigation open' : 'navigation'}
            aria-label="Main navigation"
          >
            {NAV_TABS.map(item => (
              <a
                key={item.id}
                href={item.hash}
                className={tab === item.id ? 'active' : ''}
                aria-current={tab === item.id ? 'page' : undefined}
                onClick={event => {
                  event.preventDefault();
                  navigateToTab(item.id, item.id === 'research' ? 'about' : undefined);
                }}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <a className="header-contact" href={`mailto:${profile.email}`}>
            Let’s talk <Icon name="arrow" size={14} />
          </a>

          <button
            ref={menuButtonRef}
            aria-controls="main-navigation"
            className="menu-toggle icon-button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
          >
            <Icon name={menuOpen ? 'close' : 'menu'} size={22} />
          </button>
        </div>
      </header>

      <div className="page-layout">
        <aside className="profile">
          <div className="profile-inner">
            <div className="portrait-wrap">
              <img className="portrait" src={portrait} alt={`Portrait of ${profile.name}`} />
              <button
                className="photo-edit"
                onClick={() => photoInput.current?.click()}
                aria-label="Preview your own profile photo"
                title="Preview your own photo"
              >
                <Icon name="camera" size={16} />
              </button>
              <input
                ref={photoInput}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={uploadPhoto}
                hidden
              />
            </div>

            <div className="profile-info">
              <h2>
                {profile.name}
                <span>.</span>
              </h2>
              <p className="profile-role">{profile.role}</p>
              <p className="profile-institution">{profile.institution}</p>
              <p className="location">
                <Icon name="pin" size={14} />
                {profile.location}
              </p>
              <div className="profile-divider" />
              <div className="social-links">
                {Object.entries(profile.links).map(([name, url]) => (
                  <a href={url} key={name} target="_blank" rel="noreferrer">
                    <Icon
                      name={
                        (
                          {
                            'Google Scholar': 'scholar',
                            GitHub: 'github',
                            LinkedIn: 'linkedin',
                            ORCID: 'orcid',
                          } as Record<string, IconName>
                        )[name]
                      }
                    />
                    <span>{name}</span>
                    <Icon name="arrow" size={12} className="social-arrow" />
                  </a>
                ))}
                <a href={`mailto:${profile.email}`}>
                  <Icon name="mail" />
                  <span>Email me</span>
                  <Icon name="arrow" size={12} className="social-arrow" />
                </a>
              </div>
              <a href="/CV.pdf" download className="cv-button">
                <Icon name="download" size={16} />
                Download CV <span>↓</span>
              </a>
              <div className="availability">
                <span className="status-dot" />
                <span>Open to PhD opportunities</span>
              </div>
            </div>
          </div>
        </aside>

        <main id="main-content">
          {tab === 'research' && (
            <>
              <section id="about" className="intro">
                <div className="eyebrow">
                  <span /> A LITTLE ABOUT ME
                </div>
                <h1>
                  Building robots that <br />
                  understand and interact <br />
                  with the <span className="serif-word">world.</span>
                </h1>
                <div className="intro-copy">
                  <p>
                    I’m Abid, a robotics and mechatronics researcher working at the intersection of{' '}
                    <strong>
                      bio-inspired robot modeling, FEA/CFD multiphysics simulation, and field-tested control systems.
                    </strong>
                  </p>
                  <p>
                    I am a <strong>Founding Researcher</strong> at the{' '}
                    <strong>BioDynamics Lab, University of Dhaka</strong>, focusing on numerical simulation, kinematic and dynamic modeling, FEA/CFD multiphysics, and control algorithms — alongside research across Cortex AI Lab and MAIM Lab as I prepare for a PhD in robotics.
                  </p>
                </div>
                <div className="interest-tags">
                  <span>Bio-Inspired Robotics</span>
                  <span>FEA / CFD Multiphysics</span>
                  <span>Kinematic &amp; Dynamic Modeling</span>
                </div>
                <div className="intro-links-row">
                  <a href={`mailto:${profile.email}?subject=Research%20opportunity`} className="intro-contact">
                    Interested in collaborating?{' '}
                    <span>
                      Let’s connect <Icon name="arrow" size={13} />
                    </span>
                  </a>
                  <nav className="section-jump" aria-label="Jump to academic section">
                    {RESEARCH_SECTIONS.slice(1).map(sec => (
                      <a key={sec.id} href={`#${sec.id}`}>
                        {sec.label}
                      </a>
                    ))}
                  </nav>
                </div>
              </section>

              <section id="research" className="content-section research-section">
                <SectionHeading number="01" title="Selected research">
                  <span className="heading-note">Modeling, multiphysics simulation, and robot trials.</span>
                </SectionHeading>

                <div className="research-filters" aria-label="Filter research projects">
                  {RESEARCH_CATEGORIES.map(item => (
                    <button
                      key={item}
                      className={filter === item ? 'selected' : ''}
                      onClick={() => setFilter(item)}
                      aria-pressed={filter === item}
                    >
                      {item}
                      {item === 'All projects' && (
                        <span>{String(projects.length).padStart(2, '0')}</span>
                      )}
                    </button>
                  ))}
                </div>

                <div className="project-grid">
                  {projects
                    .filter(project => filter === 'All projects' || project.category === filter)
                    .map(project => {
                      const worksItems = getWorksItems(project.worksKey);
                      const hasVideoUrl = isValidExternalUrl(project.videoUrl);
                      const hasActions =
                        Boolean(project.paperUrl) || hasVideoUrl || worksItems.length > 0;

                      return (
                        <article className="project-card" key={project.id}>
                          <div className="project-media">
                            <ProjectMedia project={project} />
                            <span className="media-label">
                              <span />
                              {project.mediaLabel}
                            </span>
                            <button
                              className="media-open"
                              aria-label={`View ${project.title}`}
                              onClick={() => setModal({ type: 'project', project })}
                            >
                              <Icon name="arrow" size={15} />
                            </button>
                          </div>

                          <div className="project-content">
                            <span className="project-year">{project.year}</span>
                            <button
                              className="project-title"
                              onClick={() => setModal({ type: 'project', project })}
                            >
                              <h3>{project.title}</h3>
                              <Icon name="arrow" size={14} />
                            </button>

                            {project.awards && project.awards.length > 0 && (
                              <div className="card-awards">
                                {project.awards.map(award => (
                                  <span key={award}>
                                    <Icon name="award" size={11} />
                                    {award}
                                  </span>
                                ))}
                              </div>
                            )}

                            <p>{project.description}</p>

                            <div className="project-tags">
                              {project.tags.map(tag => (
                                <span key={tag}>{tag}</span>
                              ))}
                            </div>

                            {hasActions && (
                              <div className="card-actions">
                                {project.paperUrl && (
                                  <a
                                    className="card-action-btn"
                                    href={project.paperUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                  >
                                    <Icon name="file" size={11} />
                                    Paper
                                  </a>
                                )}
                                {hasVideoUrl && (
                                  <a
                                    className="card-action-btn"
                                    href={project.videoUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                  >
                                    <Icon name="play" size={11} />
                                    Video
                                  </a>
                                )}
                                {worksItems.length > 0 && project.worksKey && (
                                  <button
                                    type="button"
                                    className="card-action-btn"
                                    onClick={() => openGallery(project.worksKey!, 0)}
                                  >
                                    <Icon name="images" size={11} />
                                    Works ({worksItems.length})
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        </article>
                      );
                    })}
                </div>

                <div className="research-footnote">
                  <span aria-hidden="true" />
                  <p>
                    A selection of peer-reviewed and thesis research. Browse the{' '}
                    <a
                      href="#works"
                      className="footnote-link"
                      onClick={event => {
                        event.preventDefault();
                        navigateToTab('works');
                      }}
                    >
                      Works gallery
                    </a>{' '}
                    for simulation and test figures.
                  </p>
                </div>
              </section>

              <section id="publications" className="content-section">
                <SectionHeading number="02" title="Publications">
                  <a
                    href={profile.links['Google Scholar']}
                    target="_blank"
                    rel="noreferrer"
                    className="text-link"
                  >
                    Google Scholar <Icon name="arrow" size={13} />
                  </a>
                </SectionHeading>
                <div className="publications-list">
                  {publications
                    .slice(0, showAllPublications ? publications.length : 2)
                    .map(pub => (
                      <article className="publication" key={pub.id}>
                        <div className="pub-year">
                          {pub.year}
                          <span>{pub.type}</span>
                        </div>
                        <div className="pub-content">
                          <button
                            className="publication-title"
                            onClick={() => setModal({ type: 'publication', publication: pub })}
                          >
                            {pub.title}
                            <Icon name="arrow" size={14} />
                          </button>
                          <p className="authors">
                            {pub.authors.split('Abid Chowdhury').map((part, index) => (
                              <span key={index}>
                                {index > 0 && <strong>Abid Chowdhury</strong>}
                                {part}
                              </span>
                            ))}
                          </p>
                          <p className="venue">{pub.venue}</p>
                          <div className="publication-actions">
                            <button
                              onClick={() => setModal({ type: 'publication', publication: pub })}
                            >
                              <Icon name="file" size={13} /> Paper
                            </button>
                            {pub.articleUrl && (
                              <a href={pub.articleUrl} target="_blank" rel="noreferrer">
                                <Icon name="arrow" size={12} /> Article
                              </a>
                            )}
                            {pub.videoUrl && (
                              <a href={pub.videoUrl} target="_blank" rel="noreferrer">
                                <Icon name="play" size={12} /> Video
                              </a>
                            )}
                            {pub.doi && (
                              <button onClick={() => setModal({ type: 'doi', publication: pub })}>
                                <Icon name="link" size={13} /> DOI
                              </button>
                            )}
                            <button onClick={() => setModal({ type: 'bibtex', publication: pub })}>
                              <span className="code-icon">{'{ }'}</span> BibTeX
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}
                </div>
                {publications.length > 2 && (
                  <button
                    className="text-link more-publications"
                    onClick={() => setShowAllPublications(!showAllPublications)}
                  >
                    {showAllPublications
                      ? 'Show selected publications'
                      : `View all ${publications.length} publications`}
                    <span>{showAllPublications ? '−' : '+'}</span>
                  </button>
                )}
              </section>

              <section id="education" className="content-section">
                <SectionHeading number="03" title="Education" />
                <div className="timeline">
                  {education.map(item => (
                    <article className="timeline-item" key={item.title}>
                      <div className="timeline-date">{item.date}</div>
                      <div className="timeline-content">
                        <h3>{item.title}</h3>
                        <p className="organization">{item.org}</p>
                        <p className="timeline-meta">{item.detail}</p>
                        <p className="timeline-description">{item.description}</p>
                        <p className="timeline-note">{item.note}</p>
                      </div>
                    </article>
                  ))}
                </div>
              </section>

              <section id="experience" className="content-section">
                <SectionHeading number="04" title="Research experience">
                  <a
                    href="#professional"
                    className="text-link"
                    onClick={event => {
                      event.preventDefault();
                      navigateToTab('professional');
                    }}
                  >
                    Industry &amp; contracts <Icon name="arrow" size={13} />
                  </a>
                </SectionHeading>
                <div className="timeline">
                  {experience.map(item => (
                    <article className="timeline-item" key={item.title + item.org}>
                      <div className="timeline-date">
                        {item.date}
                        {item.date.includes('Present') && (
                          <span className="current-label">Current</span>
                        )}
                      </div>
                      <div className="timeline-content">
                        <h3>{item.title}</h3>
                        <p className="organization">{item.org}</p>
                        <p className="timeline-meta">{item.detail}</p>
                        <p className="timeline-description">{item.description}</p>
                        {item.note && <p className="timeline-note">{item.note}</p>}
                      </div>
                    </article>
                  ))}
                </div>
              </section>

              <section id="skills" className="content-section">
                <SectionHeading number="05" title="Technical toolkit">
                  <span className="heading-note">Tools I think and build with.</span>
                </SectionHeading>
                <div className="skills-grid">
                  {skillGroups.map(group => (
                    <div className="skill-group" key={group.name}>
                      <h3>{group.name}</h3>
                      <div>
                        {group.skills.map(skill => (
                          <span key={skill}>{skill}</span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section id="achievements" className="content-section">
                <SectionHeading number="06" title="Selected achievements" />
                <div className="achievements-list">
                  {achievements.map(item => (
                    <article key={item.title}>
                      <div className="award-icon">
                        <Icon name="award" size={20} />
                      </div>
                      <div>
                        <h3>{item.title}</h3>
                        <p>{item.description}</p>
                      </div>
                      <span>{item.year}</span>
                    </article>
                  ))}
                </div>
              </section>

              <section className="contact-panel">
                <div className="eyebrow">GOOD RESEARCH STARTS WITH A CONVERSATION</div>
                <h2>
                  Let’s build something <span className="serif-word">meaningful.</span>
                </h2>
                <p>
                  I’m looking for PhD opportunities and research collaborations in robotics.
                  <br />
                  If our interests overlap, I’d love to hear from you.
                </p>
                <a href={`mailto:${profile.email}`}>
                  Get in touch <Icon name="arrow" size={16} />
                </a>
              </section>
            </>
          )}

          {tab === 'professional' && (
            <ProfessionalView onNavigateTab={navigateToTab} onOpenGallery={openGallery} />
          )}

          {tab === 'personal' && <PersonalView onOpenGallery={openGallery} />}

          {tab === 'works' && <WorksView onOpenGallery={openGallery} />}

          <footer>
            <div>
              <span>© {new Date().getFullYear()} Md. Abid Chowdhury</span>
              <span>Built with curiosity. And a little code.</span>
            </div>
            <div className="footer-bottom">
              <span>Portfolio built with React + Vite.</span>
              <a
                href="#top"
                onClick={event => {
                  event.preventDefault();
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                Back to top ↑
              </a>
            </div>
          </footer>
        </main>
      </div>

      <dialog
        ref={dialogRef}
        onCancel={() => setModal(null)}
        onClick={event => {
          if (event.target === dialogRef.current) setModal(null);
        }}
        aria-labelledby="dialog-title"
      >
        <div className="dialog-content">
          <button
            className="dialog-close icon-button"
            onClick={() => setModal(null)}
            aria-label="Close dialog"
          >
            <Icon name="close" size={21} />
          </button>

          {modal?.type === 'project' ? (
            <>
              <div className="dialog-project-media">
                <ProjectMedia project={modal.project} />
              </div>
              <div className="eyebrow">
                {modal.project.category} · {modal.project.year}
              </div>
              <h2 id="dialog-title">{modal.project.title}</h2>

              {modal.project.awards && modal.project.awards.length > 0 && (
                <div className="card-awards card-awards--dialog">
                  {modal.project.awards.map(award => (
                    <span key={award}>
                      <Icon name="award" size={12} />
                      {award}
                    </span>
                  ))}
                </div>
              )}

              <div className="dialog-tags">
                {modal.project.tags.map(tag => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>

              {modal.project.detail.split('\n\n').map(paragraph => (
                <p key={paragraph}>{paragraph}</p>
              ))}

              <div className="dialog-actions">
                {getWorksItems(modal.project.worksKey).length > 0 && modal.project.worksKey && (
                  <button
                    type="button"
                    className="primary-button"
                    onClick={() => openGallery(modal.project.worksKey!, 0)}
                  >
                    <Icon name="images" size={15} />
                    Works gallery ({getWorksItems(modal.project.worksKey).length})
                  </button>
                )}

                {modal.project.paperUrl && (
                  <a
                    className={
                      getWorksItems(modal.project.worksKey).length > 0
                        ? 'secondary-button'
                        : 'primary-button'
                    }
                    href={modal.project.paperUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Icon name="file" size={15} />
                    Read paper <Icon name="arrow" size={13} />
                  </a>
                )}

                {isValidExternalUrl(modal.project.videoUrl) && (
                  <a
                    className="secondary-button"
                    href={modal.project.videoUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Icon name="play" size={14} />
                    Watch video <Icon name="arrow" size={13} />
                  </a>
                )}

                {modal.project.pageUrl && (
                  <a className="secondary-button" href={modal.project.pageUrl}>
                    <Icon name="link" size={14} />
                    Project breakdown <Icon name="arrow" size={13} />
                  </a>
                )}

                {!modal.project.paperUrl && !modal.project.pageUrl && (
                  <a
                    className="secondary-button"
                    href={modal.project.github}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Icon name="github" size={15} />
                    Explore related code <Icon name="arrow" size={13} />
                  </a>
                )}
              </div>

              {modal.project.github.includes('github.com/topics/') && (
                <p className="sample-note">
                  Related code link points to a general topic page while the thesis repository is finalized.
                </p>
              )}
            </>
          ) : (
            modal && (
              <>
                <div className="eyebrow">
                  {modal.publication.year} · {modal.publication.type}
                </div>
                <h2 id="dialog-title">
                  {modal.type === 'bibtex'
                    ? 'Cite this publication'
                    : modal.type === 'doi'
                    ? 'Publication DOI'
                    : modal.publication.title}
                </h2>
                {modal.type !== 'publication' && (
                  <p className="dialog-paper-title">{modal.publication.title}</p>
                )}
                {modal.type === 'bibtex' ? (
                  <>
                    <pre tabIndex={0}>{modal.publication.bibtex}</pre>
                    <button
                      className="primary-button"
                      onClick={() => copyCitation(modal.publication.bibtex)}
                    >
                      <Icon name={copied ? 'check' : 'copy'} size={16} />
                      {copied ? 'Copied to clipboard' : 'Copy BibTeX'}
                    </button>
                  </>
                ) : modal.type === 'doi' ? (
                  <>
                    <div className="doi-box">{modal.publication.doi}</div>
                    <a
                      className="primary-button"
                      href={
                        modal.publication.doi.startsWith('http')
                          ? modal.publication.doi
                          : `https://doi.org/${modal.publication.doi}`
                      }
                      target="_blank"
                      rel="noreferrer"
                    >
                      Open DOI resolver <Icon name="arrow" size={14} />
                    </a>
                  </>
                ) : (
                  <>
                    <p className="authors">{modal.publication.authors}</p>
                    <p className="venue">{modal.publication.venue}</p>
                    <h3 className="abstract-title">Abstract</h3>
                    <p>{modal.publication.abstract}</p>
                    <div className="dialog-actions">
                      <button
                        className="primary-button"
                        onClick={() =>
                          setModal({ type: 'bibtex', publication: modal.publication })
                        }
                      >
                        <Icon name="copy" size={15} />
                        Cite this paper
                      </button>
                      {modal.publication.doi && (
                        <button
                          className="secondary-button"
                          onClick={() =>
                            setModal({ type: 'doi', publication: modal.publication })
                          }
                        >
                          <Icon name="link" size={15} />
                          View DOI
                        </button>
                      )}
                      {modal.publication.articleUrl && (
                        <a
                          className="secondary-button"
                          href={modal.publication.articleUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <Icon name="file" size={14} />
                          Journal article <Icon name="arrow" size={13} />
                        </a>
                      )}
                      {modal.publication.videoUrl && (
                        <a
                          className="secondary-button"
                          href={modal.publication.videoUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <Icon name="play" size={14} />
                          Video <Icon name="arrow" size={13} />
                        </a>
                      )}
                    </div>
                  </>
                )}
              </>
            )
          )}
        </div>
      </dialog>

      <WorksLightbox
        collection={activeLightboxCollection}
        initialIndex={lightbox?.index ?? 0}
        onClose={() => setLightbox(null)}
      />

      {toast && (
        <div className="toast" role="status">
          <Icon name="check" size={17} />
          <span>{toast}</span>
          <button
            className="icon-button"
            onClick={() => setToast('')}
            aria-label="Dismiss notification"
          >
            <Icon name="close" size={16} />
          </button>
        </div>
      )}
    </>
  );
}
