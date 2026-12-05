import type { Service } from './types';

/**
 * The five service categories.
 *
 * Services will become admin-editable. Components never import
 * `staticServices` directly: they call `getServices()`. When the backend
 * endpoint exists, change only the body of `getServices()` to fetch, e.g.
 *
 *   const res = await fetch(`${process.env.API_URL}/services`, {
 *     next: { tags: ['services'] },
 *   });
 *   return (await res.json()) as Service[];
 */
const staticServices: Service[] = [
  {
    slug: 'executive-organizational-advising',
    title: 'Executive & Organizational Advising',
    tagline: 'Helping leaders make better decisions and organizations move faster.',
    audience:
      'Executive teams, growth organizations, founder-led companies, nonprofits and enterprises navigating change.',
    icon: 'compass',
    order: 1,
  },
  {
    slug: 'life-sciences-advising',
    title: 'Life Sciences Specialty Advising',
    tagline: 'Specialized expertise for organizations operating in healthcare and life sciences.',
    audience: 'Pharma, biotech, medtech, healthcare services and health innovation organizations.',
    icon: 'flask',
    order: 2,
  },
  {
    slug: 'executive-individual-coaching',
    title: 'Executive & Individual Coaching',
    tagline:
      'Helping leaders and individuals achieve clarity, growth and sustainable transformation.',
    audience:
      'Executives, emerging leaders, professionals in transition and individuals seeking intentional growth.',
    icon: 'sprout',
    order: 3,
  },
  {
    slug: 'team-building',
    title: 'Transformational Team Building',
    tagline: 'Building stronger teams that trust more, align faster and perform better.',
    audience:
      'Leadership teams, departments, cross-functional groups and organizations undergoing change.',
    icon: 'users',
    order: 4,
  },
  {
    slug: 'speaking',
    title: 'Speaking',
    tagline: 'Engaging audiences with practical insights that inspire action.',
    audience: 'Keynotes, workshops, retreats, panels and leadership events.',
    icon: 'mic',
    order: 5,
  },
];

export async function getServices(): Promise<Service[]> {
  return [...staticServices].sort((a, b) => a.order - b.order);
}

export function serviceHref(service: Pick<Service, 'slug'>) {
  return `/services/${service.slug}`;
}
