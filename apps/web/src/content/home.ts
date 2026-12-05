import { site } from './site';
import type { Cta, IconName, ImageAsset } from './types';

/**
 * Home page content. Each key matches one section component in
 * src/components/website/home/. Copy is drafted from the business plan;
 * lines marked DRAFT still need Rod's sign-off.
 */
export const home = {
  meta: {
    title: 'Tailored Transformations | Executive Advising, Coaching & Speaking',
    description:
      'Rod Taylor helps leaders, individuals, teams and organizations transform intent into impact through executive advising, life sciences expertise, coaching, team building and speaking.',
  },

  hero: {
    eyebrow: 'Advising · Coaching · Inspiring',
    title: 'Helping leaders, teams and organizations transform intent into',
    /** Last words of the title, set in italic serif for emphasis. */
    titleEmphasis: 'impact.',
    lead: 'Executive advisory, life sciences expertise, coaching, team transformation and speaking, designed to create measurable impact.',
    ctas: [
      { label: 'Request a consultation', href: '/contact', variant: 'primary' },
      { label: 'Explore services', href: '/services', variant: 'secondary' },
    ] satisfies Cta[],
    image: {
      src: '/images/home/hero-portrait.png',
      alt: 'Rod Taylor, founder of Tailored Transformations', // PLACEHOLDER photo
      width: 960,
      height: 1200,
      placeholder: true,
    } satisfies ImageAsset,
    /** Small card that overlaps the portrait. */
    badge: { value: '30+', label: 'years of executive leadership' },
  },

  intro: {
    eyebrow: 'Tailored Transformations',
    statement:
      'Change is constant. Transformation is a choice, and it works best when it is tailored.',
    // DRAFT: expands the plan's one-line description
    body: [
      'Tailored Transformations helps executives, individuals, teams and organizations navigate complexity and change through strategic advising, executive and individual coaching, team building and speaking.',
      'Every engagement starts with your situation, not a template, and is built to turn clear intent into results you can see.',
    ],
  },

  services: {
    eyebrow: 'Services',
    title: 'Five ways to work together',
    lead: 'Each service draws on more than three decades of leading organizations through growth and change.',
    cta: { label: 'View all services', href: '/services' } satisfies Cta,
  },

  audiences: {
    eyebrow: 'Who we help',
    title: 'For people and organizations ready for what comes next',
    items: [
      {
        icon: 'briefcase',
        title: 'Executives & leadership teams',
        body: 'Decision support, strategic clarity and a trusted sounding board when the stakes are high.',
      },
      {
        icon: 'user',
        title: 'Individuals in transition',
        body: 'Emerging leaders and professionals seeking clarity, growth and an intentional next step.',
      },
      {
        icon: 'users',
        title: 'Teams',
        body: 'Departments and cross-functional groups that want to trust more, align faster and perform better.',
      },
      {
        icon: 'building',
        title: 'Organizations',
        body: 'Founder-led companies, nonprofits, enterprises and life sciences organizations navigating change.',
      },
    ] satisfies { icon: IconName; title: string; body: string }[],
  },

  founder: {
    eyebrow: 'Meet the founder',
    name: 'Rod Taylor',
    role: 'Founder & Principal',
    // DRAFT: from the business plan; Rod to confirm wording
    body: [
      'Rod Taylor founded Tailored Transformations after more than 30 years of executive leadership across life sciences, strategy, stakeholder engagement, business transformation and organizational performance.',
      'He brings that experience, and years of high-stakes coaching, to every leader and team he works with.',
    ],
    expertise: [
      'Life sciences',
      'Strategy',
      'Stakeholder engagement',
      'Business transformation',
      'Organizational performance',
      'High-stakes coaching',
    ],
    image: {
      src: '/images/home/founder.jpg',
      alt: 'Rod Taylor', // PLACEHOLDER photo
      width: 960,
      height: 1080,
      placeholder: true,
    } satisfies ImageAsset,
    ctas: [
      { label: 'More about Rod', href: '/about', variant: 'primary' },
      { label: 'Connect on LinkedIn', href: site.social.linkedin, variant: 'secondary' },
    ] satisfies Cta[],
  },

  // DRAFT: a simple "how it starts" outline; not in the plan, confirm with Rod
  process: {
    eyebrow: 'How it starts',
    title: 'A conversation first',
    steps: [
      {
        icon: 'message',
        title: 'Start a conversation',
        body: 'Tell us where you are and what you want to change. No obligation.',
      },
      {
        icon: 'route',
        title: 'Shape a tailored plan',
        body: 'Together we choose the right mix of advising, coaching or team work.',
      },
      {
        icon: 'refresh',
        title: 'Transform with support',
        body: 'Steady guidance as intent turns into decisions, habits and results.',
      },
    ] satisfies { icon: IconName; title: string; body: string }[],
  },

  closingCta: {
    title: 'Ready to turn intent into impact?',
    body: 'Start with a conversation about where you are and where you want to go.',
    cta: { label: 'Request a consultation', href: '/contact' } satisfies Cta,
  },
} as const;

export type HomeContent = typeof home;
