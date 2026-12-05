/**
 * Copy for the 404 page (unknown URLs and unknown /services/[slug]).
 *
 * DRAFT = written by us to fill the design, needs Rod's sign-off.
 * Every string here is DRAFT.
 */

export type NotFoundContent = typeof notFoundPage;

export const notFoundPage = {
  meta: {
    title: 'Page not found | Tailored Transformations',
    description:
      'This page could not be found. Head back to the home page, browse services or get in touch.',
  },

  hero: {
    eyebrow: 'Error 404 · Page not found',
    /** Headline words; the last part is set in italic with the apricot stroke. */
    title: 'Our findings: this page doesn’t',
    titleEmphasis: 'exist.',
    lead: 'We looked at it from every angle and even built a 2×2. The page has moved or never existed. Our recommendation: start again somewhere useful.',
    /** Shown before the address that was asked for. Hidden if the address is unknown. */
    requestedLabel: 'You asked for',
    primary: { label: 'Back to home', href: '/' },
    secondary: { label: 'Explore services', href: '/services' },
    /** Small line under the buttons. {link} becomes the contact link. */
    help: 'Followed a link that should work? {link} and we’ll put it right.',
    helpLink: { label: 'Let us know', href: '/contact' },
  },

  /**
   * The consulting-slide joke beside the headline: a 2×2 matrix where the
   * page ends up in the "You are here" corner. Decorative (hidden from
   * screen readers; the headline already says it).
   */
  exhibit: {
    label: 'Exhibit 404',
    title: 'Where this page stands',
    xAxis: 'How hard you looked',
    yAxis: 'Chance it exists',
    /** Quadrants in reading order: top-left, top-right, bottom-left, bottom-right (the dot lands here). */
    quadrants: ['Right under your nose', 'Found it', 'Probably a typo', 'You are here'],
    dot: 'This page',
    source: 'Source: Tailored Transformations analysis. n\u00a0=\u00a01 missing page.',
  },
} as const;
