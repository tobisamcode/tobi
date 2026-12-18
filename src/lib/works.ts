/* Selected work. Mockups (screenshot on an Unsplash photo) live in
   /public/images/works — PNG originals, WebP sizes in web/, credits in
   CREDITS.md. URLs were read off the browser bar in Tobi's screenshots.
   First shot is the cover. */

export interface WorkShot {
  /** Mockup basename in /public/images/works (PNG original + web/*.webp sizes). */
  file: string;
  /** What this view shows, for alt text. */
  label: string;
}

export interface Work {
  slug: string;
  title: string;
  /** One-line description of the product. */
  summary: string;
  category: string;
  /** Where it was built — matches `company` in experience.ts when relevant. */
  context: string;
  url: string;
  shots: WorkShot[];
}

export const works: Work[] = [
  {
    slug: 'foren',
    title: 'Foren',
    summary: 'Marketing site, business onboarding, and banking login for a regulated cross-border bank.',
    category: 'Fintech',
    context: 'Foren',
    url: 'https://foren.co',
    shots: [
      { file: 'foren-site', label: 'foren.co homepage' },
      { file: 'foren-onboarding', label: 'Business onboarding — onboarding.foren.co' },
      { file: 'foren-login', label: 'Business banking login' },
    ],
  },
  {
    slug: 'accion-business-banking',
    title: 'Accion MfB Business Banking',
    summary: 'Corporate account opening, account updates, and CAC services for Accion Microfinance Bank.',
    category: 'Banking',
    context: 'Accion Microfinance Bank',
    url: 'https://businessbanking.accionmfb.com',
    shots: [
      { file: 'accion-business-banking', label: 'Business banking platform home' },
    ],
  },
  {
    slug: 'webcite',
    title: 'WebCite',
    summary: 'The evidence layer for AI apps and agents — checks claims against sources and cites them.',
    category: 'AI',
    context: 'StrategyConnect',
    url: 'https://webcite.co',
    shots: [{ file: 'webcite', label: 'WebCite homepage' }],
  },
  {
    slug: 'marvin',
    title: 'Marvin',
    summary: 'AI built for serious knowledge work — consultant-grade decks from a prompt and files.',
    category: 'AI',
    context: 'StrategyConnect',
    url: 'https://consultmarvin.com',
    shots: [{ file: 'marvin', label: 'Marvin homepage' }],
  },
  {
    slug: 'strategyconnect',
    title: 'StrategyConnect',
    summary: 'Senior, AI-accelerated experts matched to critical business problems on demand.',
    category: 'Marketplace',
    context: 'StrategyConnect',
    url: 'https://strategyconnect.co',
    shots: [{ file: 'strategyconnect', label: 'StrategyConnect homepage' }],
  },
  {
    slug: 'afefe',
    title: 'Afefe',
    summary: 'The operating system for modern workforce talent — learners, instructors, and employers.',
    category: 'EdTech',
    context: 'Freelance',
    url: 'https://afefe.com',
    shots: [
      { file: 'afefe', label: 'Afefe homepage' },
      { file: 'afefe-login', label: 'Afefe login' },
    ],
  },
  {
    slug: 'aider',
    title: 'Aider',
    summary: 'A rental marketplace for renting and lending equipment across Lagos.',
    category: 'Marketplace',
    context: 'Freelance',
    url: 'https://aiderapp.com',
    shots: [{ file: 'aider', label: 'Aider homepage' }],
  },
  {
    slug: 'springfield-mfb',
    title: 'Springfield Microfinance Bank',
    summary: 'Website for a CBN-approved microfinance bank — savings, loans, and investments.',
    category: 'Banking',
    context: 'Freelance',
    url: 'https://springfieldmfb.com',
    shots: [{ file: 'springfield-mfb', label: 'Springfield MfB homepage' }],
  },
  {
    slug: 'chisom-nwokwu',
    title: 'Chisom Nwokwu',
    summary: 'Personal site for a software engineer, published author, and global speaker.',
    category: 'Personal brand',
    context: 'Freelance',
    url: 'https://www.chisomnwokwu.com/',
    shots: [{ file: 'chisom-nwokwu', label: 'chisomnwokwu.com homepage' }],
  },
];

/** 800w / 1600w / 2400w WebP renditions of a mockup. */
export function shotSrcset(file: string): string {
  return [
    `/images/works/web/${file}-sm.webp 800w`,
    `/images/works/web/${file}.webp 1600w`,
    `/images/works/web/${file}-lg.webp 2400w`,
  ].join(', ');
}

export function shotSrc(file: string): string {
  return `/images/works/web/${file}.webp`;
}

/** Every mockup in project order — the showreel plays through these. */
export const reel = works.flatMap((work) =>
  work.shots.map((shot) => ({ ...shot, title: work.title, url: work.url })),
);
