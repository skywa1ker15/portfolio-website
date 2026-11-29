/**
 * Identity and contact details. Everything the site says about Rushil
 * comes from this folder, so updating a fact is a one-line change.
 *
 * `email` and `cv` stay null until Rushil supplies them; the UI hides
 * anything that depends on a null value rather than showing a placeholder.
 */

export interface ProfileLink {
  label: string;
  href: string;
  /** Short note on what the visitor will find there. */
  note: string;
}

export const site = {
  name: 'Rushil Byroo',
  url: 'https://rushilbyroo.pages.dev',
  location: 'KwaZulu-Natal, South Africa',
  role: 'AI & Automation Specialist',
  /** The one sentence a recruiter should leave with. */
  positioning:
    'I work in AI and automation, and I build simulations, games and tools that actually run.',
  description:
    'Rushil Byroo is an AI and automation specialist in KwaZulu-Natal, South Africa, working across Python, machine learning and data, who also builds physics simulations, artificial-life systems and browser games.',
  email: null as string | null,
  cv: null as string | null,
  links: [
    { label: 'GitHub', href: 'https://github.com/skywa1ker15', note: 'Source code and docs' },
    { label: 'LinkedIn', href: 'https://linkedin.com/in/rushil-byroo', note: 'Work history' },
    {
      label: 'ArtStation',
      href: 'https://skywalker_15.artstation.com',
      note: '3D and visual work',
    },
    { label: 'Behance', href: 'https://behance.net/rushilbyroo', note: 'Design projects' },
  ] satisfies ProfileLink[],
} as const;
