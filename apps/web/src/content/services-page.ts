import type { Cta } from './types';

/**
 * Copy for /services and for the shared layout of /services/[slug]
 * that is NOT about one service (headings, labels, closing invitations).
 * The services themselves live in services.ts.
 *
 * DRAFT = written by us to fill the design, needs Rod's sign-off.
 */

export type HeroStat = {
  value: number;
  suffix?: string;
  label: string;
};

/** One stop on the "ways to work together" tape measure, shortest first. */
export type EngagementShape = {
  name: string;
  /** Length as words, e.g. "90 minutes". */
  length: string;
  body: string;
  /** Services this shape belongs to (slugs). Links are drawn from these. */
  services: string[];
};

export const servicesPage = {
  meta: {
    title: 'Services | Tailored Transformations',
    // DRAFT
    description:
      'Executive and organizational advising, life sciences advising, executive coaching, team building and speaking from Rod Taylor and Tailored Transformations.',
  },

  hero: {
    eyebrow: 'Services',
    // DRAFT: echoes the plan's "transform intent into impact"
    title: 'Five ways to turn intent into',
    titleEmphasis: 'impact.',
    // DRAFT
    lead: 'Advising, life sciences expertise, coaching, team building and speaking. Every engagement is cut to fit the leader, team or organization in front of us.',
    ctas: [
      { label: 'Request a consultation', href: '/contact', variant: 'primary' },
      { label: 'Find your fit', href: '#fit', variant: 'secondary' },
    ] satisfies Cta[],
    /** The first stat counts the services, so it follows the data. */
    serviceCountLabel: 'Service areas',
    stats: [
      // SOURCE: plan ("more than 30 years")
      { value: 30, suffix: '+', label: 'Years of executive leadership' },
      // DRAFT: assumes Rod leads every engagement personally. Confirm.
      { value: 1, label: 'Senior advisor on every engagement' },
    ] satisfies HeroStat[],
  },

  clients: {
    label: 'Who we work with',
    // SOURCE: drawn from the plan's ideal clients
    items: [
      'Executive teams',
      'Founder-led companies',
      'Biotech & pharma',
      'Medtech',
      'Nonprofits',
      'Emerging leaders',
      'Leadership teams',
      'Industry events',
    ],
  },

  index: {
    railLabel: 'Services on this page',
    forLabel: 'Best for',
    /** "Explore {shortTitle}" link under each service. */
    explorePrefix: 'Explore',
  },

  fit: {
    eyebrow: 'Finding your fit',
    title: 'Not sure where to',
    titleEmphasis: 'start?',
    // DRAFT
    lead: 'Start with what you need right now. The first conversation is where the rest gets shaped.',
    needLabel: 'If you need…',
    serviceLabel: 'Start with',
  },

  ways: {
    eyebrow: 'Ways to work together',
    title: 'From one conversation to a lasting',
    titleEmphasis: 'partnership.',
    // DRAFT
    lead: 'Some needs fit in a single session. Others take a season. Engagements are measured to the work, never padded to fill a package.',
    scale: ['Hours', 'Days', 'Weeks', 'Months'],
    // SOURCE: shapes and lengths from the plan's offer list (no prices). Bodies DRAFT.
    shapes: [
      {
        name: 'Strategy session',
        length: '90 minutes',
        body: 'One decision, one focused session, a written summary after.',
        services: ['executive-organizational-advising'],
      },
      {
        name: 'Keynote or workshop',
        length: 'An hour to a day',
        body: 'A talk or working session for your team or event.',
        services: ['speaking', 'team-building'],
      },
      {
        name: 'Retreat or offsite',
        length: 'One or more days',
        body: 'Facilitated time away to align, rebuild trust and plan.',
        services: ['team-building'],
      },
      {
        name: 'Focused project',
        length: '6–10 weeks',
        body: 'A defined initiative with a clear finish line.',
        services: ['life-sciences-advising', 'executive-organizational-advising'],
      },
      {
        name: 'Ongoing partnership',
        length: 'Month to month',
        body: 'Advisory retainers, coaching and fractional leadership.',
        services: [
          'executive-organizational-advising',
          'life-sciences-advising',
          'executive-individual-coaching',
        ],
      },
    ] satisfies EngagementShape[],
  },

  closing: {
    title: 'Every engagement starts with a',
    titleEmphasis: 'conversation.',
    // DRAFT
    body: 'Tell us what you are working on. We will listen first, then suggest the shape of support that fits.',
    ctas: [
      { label: 'Request a consultation', href: '/contact', variant: 'primary' },
      { label: 'Meet Rod', href: '/about', variant: 'secondary' },
    ] satisfies Cta[],
  },

  /** Labels for the shared /services/[slug] layout. */
  detail: {
    breadcrumbLabel: 'Services',
    numberPrefix: 'No.',
    ctaConsult: 'Request a consultation',
    ctaAll: 'All services',
    needs: {
      eyebrow: 'Sound familiar?',
      title: 'Where it',
      titleEmphasis: 'helps.',
    },
    approach: {
      eyebrow: 'How we help',
      title: 'Measured first, then',
      titleEmphasis: 'tailored.',
    },
    offerings: {
      eyebrow: 'What’s included',
      formatsTitle: 'Ways to engage',
    },
    fit: {
      clientsTitle: 'Who it’s for',
      outcomesTitle: 'What changes',
    },
    others: {
      eyebrow: 'Keep exploring',
      title: 'Other services',
    },
    closing: {
      /** Followed by the service's shortTitle in italic: "Talk to Rod about coaching." */
      title: 'Talk to Rod about',
      // DRAFT
      body: 'A short first conversation is enough to see whether this is the right fit, and what shape it should take.',
      secondary: { label: 'Meet Rod', href: '/about' } satisfies Cta,
    },
  },
} as const;

export type ServicesPageContent = typeof servicesPage;
