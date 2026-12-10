import { site } from './content/site';

/**
 * Every page the site serves. The prerender step writes one static HTML
 * file per entry, with its own title and description, so search engines
 * and link previews see real content without running JavaScript.
 */
export interface RouteMeta {
  path: string;
  title: string;
  description: string;
}

export const routes: RouteMeta[] = [
  {
    path: '/',
    title: `${site.name} | AI, automation and creative technology`,
    description: site.description,
  },
  {
    path: '/services',
    title: `AI automation for small businesses | ${site.name}`,
    description:
      'Automation for small businesses in KwaZulu-Natal: inbox and enquiry sorting, invoice capture with VAT checks, and weekly reports. Try two working demos in your browser.',
  },
];

export const notFoundMeta: RouteMeta = {
  path: '/404',
  title: `Page not found | ${site.name}`,
  description: 'This page does not exist.',
};

export function metaFor(pathname: string): RouteMeta {
  const clean = pathname.replace(/\/+$/, '') || '/';
  return routes.find((r) => r.path === clean) ?? notFoundMeta;
}

/** Sections on the home page, in order. Drives the header and the section rail. */
export const homeSections = [
  { id: 'top', label: 'Introduction' },
  { id: 'work', label: 'Work' },
  { id: 'practice', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'education', label: 'Education' },
  { id: 'contact', label: 'Contact' },
] as const;

export type HomeSectionId = (typeof homeSections)[number]['id'];
