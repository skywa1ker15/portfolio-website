/**
 * Experience, skills and education. Wording follows Rushil's own
 * description of each role; nothing here is an invented outcome or metric.
 * Meridian Group's internal systems, customers and workflows are never named.
 */

export interface Role {
  organisation: string;
  /** null until the exact job title is confirmed. */
  title: string | null;
  /** Used in place of a title when the title is unconfirmed. */
  descriptor?: string;
  period: string;
  current: boolean;
  points: string[];
}

export const experience: Role[] = [
  {
    organisation: 'Meridian Group',
    title: 'AI & Automation Specialist',
    period: 'November 2026 to present',
    current: true,
    points: [
      'Applies AI tools and automation to everyday business work.',
      'Builds and maintains Excel-based data processing.',
      'Provides on-site IT support and remote computer support.',
      'Works directly with customers to resolve technical problems.',
    ],
  },
  {
    organisation: 'CRU Trading (Cells Are Us)',
    title: null,
    descriptor: 'Device testing and ecommerce',
    period: 'February 2026 to October 2026',
    current: false,
    points: [
      'Tested mobile phones.',
      'Handled ecommerce work across Takealot, Bob Shop and Aucor.',
    ],
  },
];

export interface SkillGroup {
  name: string;
  side: 'professional' | 'creative';
  skills: string[];
  /** Where a visitor can see these skills used. Slugs from projects.ts. */
  evidence: string[];
}

export const skillGroups: SkillGroup[] = [
  {
    name: 'Data and machine learning',
    side: 'professional',
    skills: ['Python', 'Pandas', 'NumPy', 'Scikit-learn', 'Machine learning', 'NLP'],
    evidence: [],
  },
  {
    name: 'Analytics and reporting',
    side: 'professional',
    skills: ['SQL', 'Power BI', 'Excel'],
    evidence: [],
  },
  {
    name: 'AI and automation',
    side: 'professional',
    skills: ['AI-assisted development', 'Workflow automation', 'LLMs and local models'],
    evidence: [],
  },
  {
    name: 'IT and support',
    side: 'professional',
    skills: ['Technical troubleshooting', 'Remote support', 'Microsoft 365', 'Git and GitHub'],
    evidence: [],
  },
  {
    name: 'Software and simulation',
    side: 'creative',
    skills: [
      'TypeScript',
      'React',
      'Three.js',
      'Babylon.js',
      'Physics engines',
      'Automated testing',
    ],
    evidence: ['velocity-shift', 'genesis', 'momentum'],
  },
  {
    name: 'Games and 3D',
    side: 'creative',
    skills: ['Godot and GDScript', 'Roblox and Luau', 'Blender', 'Canva'],
    evidence: ['after-hours', 'reality-break'],
  },
];

export const education = {
  degree: 'BSc Information Technology, majoring in Data Science',
  institution: 'Richfield Graduate Institute of Technology',
  year: '2026',
};

export interface Certification {
  provider: string | null;
  name: string;
}

/** Listed at the level Rushil has stated. Exact names, dates and links are added once supplied. */
export const certifications: Certification[] = [
  { provider: 'IBM', name: 'AI, Data Science and Machine Learning certifications' },
  { provider: 'Mimo', name: 'Python Developer' },
  { provider: 'Future Interns', name: 'Machine Learning' },
  { provider: null, name: 'Claude Code 101' },
];
