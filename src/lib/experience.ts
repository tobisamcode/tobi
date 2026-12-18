/* Career history — sourced from Tobi's LinkedIn experience section.
   Ordered oldest → newest (the timeline reads left to right). */

export interface Role {
  title: string;
  company: string;
  type: 'Full-time' | 'Contract' | 'Internship';
  /** ISO month, e.g. '2024-07'. */
  start: string;
  /** ISO month, or null while current. */
  end: string | null;
  location: string;
  country: string;
  mode: 'Remote' | 'Hybrid' | 'On-site';
  highlights: string[];
  stack: string[];
  /** Self-hosted logo under /public (falls back to initials when absent). */
  logo?: string;
  /** Shown after the company name, e.g. a former name. */
  companyNote?: string;
  /** About the company — shown in the expanded card. */
  about?: string;
  projects?: string[];
  links?: { label: string; href: string }[];
}

export const roles: Role[] = [
  {
    title: 'Frontend Engineer',
    company: 'HNG Internship',
    logo: '/images/logos/hng.jpg',
    type: 'Internship',
    start: '2020-08',
    end: '2020-12',
    location: 'Lagos, Nigeria',
    country: 'Nigeria',
    mode: 'Remote',
    highlights: [],
    stack: ['Git', 'React.js'],
  },
  {
    title: 'Frontend Developer',
    company: 'Letbud',
    logo: '/images/logos/letbud.jpg',
    type: 'Full-time',
    start: '2021-01',
    end: '2021-12',
    location: 'United Kingdom',
    country: 'United Kingdom',
    mode: 'Remote',
    highlights: [
      'Responsible for creating the visual components and layout of a web application and implementing the user interface, ensuring it is responsive and user-friendly across different devices and screen sizes.',
      'Often worked with APIs and data sources to fetch and display dynamic content on the user interface. Also used tools like Axios or the Fetch API to make HTTP requests and integrate data seamlessly into the application.',
    ],
    stack: ['React.js', 'TypeScript', 'React Query', 'Context API', 'Jira', 'Node.js', 'Tailwind CSS'],
  },
  {
    title: 'Frontend Developer',
    company: 'PayBuddy',
    logo: '/images/logos/paybuddy.jpg',
    type: 'Full-time',
    start: '2022-01',
    end: '2023-01',
    location: 'Lekki, Lagos',
    country: 'Nigeria',
    mode: 'Remote',
    highlights: [],
    stack: ['React.js', 'TypeScript'],
  },
  {
    title: 'Software Engineer',
    company: 'Study4as',
    logo: '/images/logos/study4as.jpg',
    type: 'Full-time',
    start: '2023-02',
    end: '2025-03',
    location: 'St John’s, Canada',
    country: 'Canada',
    mode: 'Remote',
    highlights: [
      'As a frontend engineer, I utilized React.js and Next.js to build performant, scalable web applications with seamless user experiences.',
      'Leveraging Apollo GraphQL, I integrated efficient and dynamic data fetching, enabling real-time interactions with backend services.',
      'I implemented end-to-end testing using Cypress to ensure robust and bug-free user interfaces and employed k6 Load Testing to optimize performance under high traffic.',
      'Additionally, I contributed to mobile app development with React Native, delivering cross-platform solutions that maintained consistency and quality across devices.',
    ],
    stack: ['React.js', 'Next.js', 'GraphQL', 'Cypress', 'k6', 'React Native'],
    projects: ['S4A', 'S4A — LMS'],
    links: [{ label: 'app.prepcohort.com', href: 'https://app.prepcohort.com/' }],
  },
  {
    title: 'Frontend Developer',
    company: 'Wave5Wireless Limited',
    logo: '/images/logos/wave5wireless.jpg',
    type: 'Contract',
    start: '2023-12',
    end: '2024-02',
    location: 'Oshodi/Isolo, Lagos',
    country: 'Nigeria',
    mode: 'Hybrid',
    highlights: [],
    stack: ['Front-End Development', 'TypeScript'],
  },
  {
    title: 'Senior Frontend Engineer — Digital Solutions',
    company: 'Accion Microfinance Bank',
    logo: '/images/logos/accion.jpg',
    type: 'Full-time',
    start: '2024-02',
    end: '2024-07',
    location: 'Lagos, Nigeria',
    country: 'Nigeria',
    mode: 'Hybrid',
    highlights: [
      'Spearheaded the build of Octopus, an internal dashboard enabling bank leadership to monitor and manage 50k+ customers, loans, transactions, and savings, boosting operational efficiency and accelerating issue resolution.',
    ],
    stack: ['TypeScript', 'React'],
  },
  {
    title: 'Lead Frontend Engineer — Payment & Business Banking',
    company: 'Accion Microfinance Bank',
    logo: '/images/logos/accion.jpg',
    type: 'Full-time',
    start: '2024-07',
    end: '2026-11',
    location: 'Lagos, Nigeria',
    country: 'Nigeria',
    mode: 'Remote',
    highlights: [
      'Spearheaded and built Accion’s business banking frontend end-to-end, a Next.js/TypeScript product for regulated corporate onboarding and account management, building the multi-step Corporate Account Opening wizard (OTP, KYC uploads, ownership by company type, signatories, limits, review/resume) and Corporate Account Update flows, integrating deep banking APIs and metadata-driven forms, and hardening the client for production with in-memory tokens, server-side encryption, rate limiting, and session refresh so it could ship as Accion’s live business banking channel.',
      'Led frontend development of GIG, an internal web app for Accion Microfinance Bank and GIG Mobility that streamlines loan applications for car, bike, and tricycle owners, with simplified account creation and KYC for users with limited digital literacy.',
    ],
    stack: ['Next.js', 'TypeScript', 'JavaScript'],
    links: [{ label: 'businessbanking.accionmfb.com', href: 'https://businessbanking.accionmfb.com/' }],
  },
  {
    title: 'Sr. Full Stack Engineer — AI Solutions',
    company: 'StrategyConnect',
    logo: '/images/logos/strategyconnect.jpg',
    type: 'Full-time',
    start: '2025-05',
    end: '2026-11',
    location: 'Dubai, UAE',
    country: 'UAE',
    mode: 'Remote',
    highlights: [
      'Spearheaded and built the webcite.co front end using Next.js and React, creating a responsive, clean interface where developers can search, view, and manage their citations without friction.',
      'Integrated the frontend with backend/LLM APIs so users can turn URLs, queries, or text into structured citation entries, complete with metadata and ready-to-use snippets.',
      'Improved performance and UX by optimising data fetching, handling loading/error states gracefully, and keeping the UI fast and intuitive even as citation lists grow.',
      'Collaborated closely with product, design, and the rest of the engineering team to turn rough ideas into shipped features — participating in scoping, giving technical input on UX flows, and iterating quickly based on user feedback.',
      'Contributed to code quality and team practices with reusable UI components, shared hooks/services, API contracts, and review guidelines, helping keep the codebase maintainable as the product and team grew.',
    ],
    stack: ['Next.js', 'React', 'Large Language Models (LLM)'],
    projects: ['StrategyConnect', 'Marvin AI Consultant', 'WebCite'],
    links: [
      { label: 'strategyconnect.co', href: 'https://strategyconnect.co/' },
      { label: 'Marvin', href: 'https://consultmarvin.com/' },
      { label: 'WebCite', href: 'https://webcite.co/' },
    ],
  },
  {
    title: 'Senior Frontend Engineer',
    company: 'Foren',
    logo: '/images/logos/foren.jpg',
    companyNote: 'Formerly Leatherback',
    type: 'Full-time',
    start: '2026-06',
    end: null,
    location: 'Greater London, UK',
    country: 'United Kingdom',
    mode: 'Remote',
    highlights: [
      'Built and shipped foren.co, the marketing site for a regulated cross-border bank, a static-first Astro/Vue site with a Sanity CMS, strict CSP, SEO, and same-origin API proxying for live FX rates.',
      'Built end-to-end Confirmation of Payee verification for GBP payments in a business banking platform, integrating the Banfico CoP API to validate recipient names against bank records before funds are sent, covering full match, partial match, no match and override outcomes.',
      'Developed the card management experience for a business banking product: a card list with search and multi-dimension filtering, card detail view with transactions, spend limits and change log, and card lifecycle actions (fund, freeze, terminate, archive, and set limits) with transaction-PIN confirmation.',
      'Built the business onboarding and KYC setup flow stakeholder management with ownership validation, email verification invitations, dynamic required-document upload with progress tracking, and a progress checklist with under-review and needs-attention states.',
    ],
    about:
      'FOREN is a cross-border bank for businesses and individuals. It helps customers hold multi-currency accounts, send and receive money internationally, swap currencies at transparent rates, and run day-to-day banking payments, recipients, cards, and team approvals through web apps built for regulated finance. Formerly known as Leatherback, FOREN focuses on making global money movement clearer and more reliable for people and companies that operate across borders.',
    stack: ['Vue.js', 'Nuxt.js', 'Astro', 'Sanity'],
    links: [
      { label: 'foren.co', href: 'https://foren.co' },
      { label: 'Onboarding', href: 'https://onboarding.foren.co/' },
      { label: 'Business banking', href: 'https://business-banking.foren.co/' },
    ],
  },
];

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function formatMonth(iso: string): string {
  const [year, month] = iso.split('-').map(Number);
  return `${MONTHS[(month ?? 1) - 1]} ${year}`;
}

/** LinkedIn-style duration, inclusive of both months: "2 yrs 5 mos". */
export function formatDuration(start: string, end: string | null, now = new Date()): string {
  const [sy, sm] = start.split('-').map(Number) as [number, number];
  const [ey, em] = end
    ? (end.split('-').map(Number) as [number, number])
    : [now.getFullYear(), now.getMonth() + 1];
  const total = (ey - sy) * 12 + (em - sm) + 1;
  const years = Math.floor(total / 12);
  const months = total % 12;
  const parts = [];
  if (years) parts.push(`${years} yr${years > 1 ? 's' : ''}`);
  if (months) parts.push(`${months} mo${months > 1 ? 's' : ''}`);
  return parts.join(' ');
}

/** Two-letter fallback mark: "Accion Microfinance Bank" → "AM". */
export function initials(company: string): string {
  return company
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? '')
    .join('');
}

export const careerStart = roles[0]!.start;
