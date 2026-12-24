/* LinkedIn recommendations, copied verbatim from Tobi's profile (received,
   newest first). Shown on /profile with initials avatars — no photos. */

export interface Recommendation {
  name: string;
  headline: string;
  /** e.g. 'Worked with Tobi on the same team'. */
  relationship: string;
  /** ISO date. */
  date: string;
  paragraphs: string[];
}

export const recommendations: Recommendation[] = [
  {
    name: 'Enyinna Sunday',
    headline:
      'Senior Software Engineer · Java Backend Engineer · Building secured and scalable enterprise fintech, banking and remittance applications',
    relationship: 'Worked with Tobi on the same team',
    date: '2025-07-21',
    paragraphs: [
      'I had the pleasure of working alongside Tobi on several high-impact projects, and I can confidently say he’s one of the sharpest frontend engineers I’ve ever collaborated with. His attention to detail, deep understanding of modern frontend frameworks, and ability to translate complex UI/UX designs into pixel-perfect, performant interfaces is unmatched.',
      'Tobi consistently brings a calm, solution-oriented mindset to the team. Whether we were debugging gnarly browser issues or implementing scalable design systems, Tobi always led with clarity and excellence. Beyond code, he’s a fantastic collaborator — quick to support teammates, open to feedback, and deeply committed to building user-focused products.',
      "If you're looking for a senior frontend engineer who not only writes clean, maintainable code but also elevates the team around him, Tobi is that person. I'd work with him again in a heartbeat.",
    ],
  },
  {
    name: 'John Eke',
    headline:
      'Senior Mobile Engineer · Building Fintech, Digital Banking & Health Tech Apps · Researcher & Software engineering',
    relationship: 'Worked with Tobi on the same team',
    date: '2025-07-21',
    paragraphs: [
      "I'm thrilled to recommend Tobi, an exceptional frontend engineer I've had the pleasure of working with. His expertise in modern frameworks and attention to detail result in flawless, high-performance interfaces. Tobi's calm and solution-oriented approach makes him a joy to collaborate with. He's a team player who supports others, welcomes feedback, and prioritizes user-focused products. If you're looking for a skilled engineer who writes clean code and elevates the team, Tobi is your person. I wholeheartedly endorse him for any frontend engineering role.",
    ],
  },
  {
    name: 'Olasunkanmi Igbasan',
    headline:
      'Backend Engineer · Building Secure Systems for Healthcare, Fintech & Proptech · Clinical Systems, Data Migration & FHIR Interoperability',
    relationship: 'Studied together',
    date: '2024-11-19',
    paragraphs: [
      'Not only would I recommend Tobi Adesokan, but I also admire his drive to continuously learn and grow. His dedication to self-improvement and his proactive approach to tackling challenges make him an asset in any team or project.',
      'I am confident that he will bring value, commitment, and enthusiasm to any opportunity he pursues.',
    ],
  },
  {
    name: 'Ololade Ajayi',
    headline:
      'Senior Product Manager · Blockchain payments · Driving Innovation & Growth in Financial Services Backed by Stable coin',
    relationship: 'Managed Tobi directly',
    date: '2024-07-15',
    paragraphs: [
      'I had the pleasure of working with Tobi at Accion Microfinance Bank, and I am continually impressed by his expertise and dedication. He consistently delivered high-quality, user-friendly front-end solutions that significantly enhanced our digital products.',
      'Tobi possesses a deep understanding of front-end development technologies and a keen eye for design. His ability to seamlessly translate complex requirements into intuitive and responsive user interfaces was invaluable to our team.',
      'I highly recommend Tobi for any front-end development role. His technical skills, creativity, and collaborative spirit will undoubtedly be an asset to any team.',
    ],
  },
];
