import type { ReactNode } from 'react';

export type IconName =
  | 'arrow'
  | 'download'
  | 'mail'
  | 'pin'
  | 'github'
  | 'scholar'
  | 'linkedin'
  | 'orcid'
  | 'link'
  | 'copy'
  | 'check'
  | 'close'
  | 'menu'
  | 'camera'
  | 'award'
  | 'file'
  | 'plus'
  | 'chevronLeft'
  | 'chevronRight'
  | 'play'
  | 'images';

export function Icon({
  name,
  size = 17,
  className = '',
}: {
  name: IconName;
  size?: number;
  className?: string;
}) {
  const paths: Record<IconName, ReactNode> = {
    arrow: <path d="M5 19 19 5M5 5h14v14" />,
    download: <path d="M12 3v12m-5-5 5 5 5-5M5 15v5h14v-5" />,
    mail: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3 6 9 7 9-7" />
      </>
    ),
    pin: (
      <>
        <path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
    github: (
      <path d="M9 19c-4 1-4-2-6-2m12 5v-4c0-1-.3-2-1-2 4-.5 7-2 7-6 0-2-1-3-2-4 0-1 0-3-.5-3-2 0-3 1-3 1a12 12 0 0 0-7 0S6.5 3 5 3c-.5 1-.5 3 0 4-1 1-2 2-2 4 0 4 3 5 7 5-.7.5-1 1-1 2v4" />
    ),
    scholar: <path d="m2 9 10-5 10 5-10 5L2 9Zm4 3v5c4 3 8 3 12 0v-5m4-3v8" />,
    linkedin: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <path d="M7 10v7m0-11v.1M11 17v-7m0 3c0-4 6-4 6 0v4" />
      </>
    ),
    orcid: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M8 10v6m0-9v.1m4 3v6h2c4 0 4-6 0-6h-2Z" />
      </>
    ),
    link: (
      <path
        d="m10 13 4-4m-6 7-1 1a4 4 0 0 1-6-6l5-5a4 4 0 0 1 6 0m0 2 1-1a4 4 0 0 1 6 6l-5 5a4 4 0 0 1-6 0"
        transform="translate(2 1)"
      />
    ),
    copy: (
      <>
        <rect x="8" y="8" width="12" height="13" rx="2" />
        <path d="M16 8V3H3v13h5" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    close: <path d="m6 6 12 12M6 18 18 6" />,
    menu: <path d="M4 6h16M4 12h16M4 18h16" />,
    camera: (
      <>
        <path d="M8 5 6 8H3v12h18V8h-3l-2-3H8Z" />
        <circle cx="12" cy="13" r="3" />
      </>
    ),
    award: (
      <>
        <circle cx="12" cy="9" r="6" />
        <path d="m8 14-2 8 6-3 6 3-2-8" />
      </>
    ),
    file: <path d="M14 3H5v18h14V8l-5-5Zm0 0v5h5M8 12h8m-8 4h6" />,
    plus: <path d="M12 5v14M5 12h14" />,
    chevronLeft: <path d="m15 18-6-6 6-6" />,
    chevronRight: <path d="m9 18 6-6-6-6" />,
    play: <polygon points="6 4 20 12 6 20 6 4" />,
    images: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <circle cx="8.5" cy="10" r="1.5" />
        <path d="m21 16-5-5-5 5-3-3-5 5" />
      </>
    ),
  };

  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}
