import { site } from './site';
import type { Cta, ImageAsset } from './types';

/**
 * About page content. Each key matches one section component in
 * src/components/website/about/.
 *
 * Sources: the business plan and the website scope. Anything marked
 * DRAFT was written to fill the design and needs Rod's sign-off;
 * PLACEHOLDER means a real asset or fact is still missing.
 */

export type Fact = { label: string; value: string };

export type Stat = {
  value: number;
  /** Shown after the number, e.g. "+". */
  suffix?: string;
  label: string;
  detail?: string;
};

export type Chapter = {
  /** Short time label in the margin ("Early career", "2004–2012", "Today"). */
  period: string;
  title: string;
  body: string;
  tags?: string[];
  /** Marks the present-day chapter (warm dot, highlighted). */
  current?: boolean;
};

export type ApproachStep = {
  /** One tailoring verb, set large in italic serif. */
  word: string;
  title: string;
  body: string;
};

export const about = {
  meta: {
    title: 'About Rod Taylor | Tailored Transformations',
    description:
      'Rod Taylor founded Tailored Transformations after more than 30 years of executive leadership across life sciences, strategy, stakeholder engagement, business transformation and high-stakes coaching.',
  },

  /** Used for the Person structured data (SEO) on this page. */
  person: {
    name: 'Rod Taylor',
    jobTitle: 'Founder & Principal',
    knowsAbout: [
      'Executive advising',
      'Life sciences',
      'Strategy',
      'Stakeholder engagement',
      'Business transformation',
      'Organizational performance',
      'Executive coaching',
    ],
  },

  hero: {
    eyebrow: 'About Tailored Transformations',
    title: 'Experience that leads. Advice that',
    /** Last word of the title, set in italic serif with a drawn underline. */
    titleEmphasis: 'fits.',
    // DRAFT
    lead: 'Tailored Transformations is the practice of Rod Taylor: more than 30 years of executive leadership, now focused on helping leaders, teams and organizations turn intent into impact.',
    ctas: [
      { label: 'Request a consultation', href: '/contact', variant: 'primary' },
      { label: 'Explore services', href: '/services', variant: 'secondary' },
    ] satisfies Cta[],
    portrait: {
      // PLACEHOLDER: drop Rod's headshot here (portrait, about 4:5) and set placeholder: false
      src: '/images/about/rod-portrait.jpg',
      alt: 'Rod Taylor, founder of Tailored Transformations',
      width: 960,
      height: 1200,
      placeholder: true,
    } satisfies ImageAsset,
    /** Initials drawn in the portrait frame while the photo is missing. */
    monogram: 'RT',
    caption: { name: 'Rod Taylor', role: 'Founder & Principal' },
    badge: { value: '30+', label: 'years of executive leadership' },
  },

  /** Scrolling band under the hero. From the plan's list of experience. */
  expertise: {
    label: 'Areas of experience',
    items: [
      'Life sciences',
      'Strategy',
      'Stakeholder engagement',
      'Business transformation',
      'Organizational performance',
      'High-stakes coaching',
    ],
  },

  story: {
    eyebrow: 'The story',
    title: 'A career spent helping organizations',
    titleEmphasis: 'move.',
    // DRAFT: expands the plan's two-line founder summary. Rod to confirm facts and tone.
    body: [
      'For more than three decades, Rod Taylor has led where science, strategy and people meet. His executive career spans life sciences, strategy, stakeholder engagement, business transformation and organizational performance: the work of helping complex organizations decide well and move together.',
      'Along the way he became the person leaders called when the stakes were high. Coaching executives through pivotal decisions, aligning functions that rarely spoke the same language and steadying teams through change taught him that transformation is seldom a technical problem. It is a human one.',
      'He founded Tailored Transformations to bring that experience directly to the leaders, individuals, teams and organizations who need it, with advice built around their situation rather than a template.',
    ],
    /** Shown between the first and second paragraphs. */
    quote: {
      // PLACEHOLDER: invented line. Replace with Rod's own words or remove.
      text: 'Transformation isn’t something you do to people. It’s something you build with them.',
      attribution: 'Rod Taylor',
    },
    facts: {
      title: 'Fact file',
      items: [
        { label: 'Role', value: 'Founder & Principal' },
        { label: 'Experience', value: '30+ years of executive leadership' },
        { label: 'Industry depth', value: 'Life sciences and healthcare' },
        { label: 'Works with', value: 'Executives, individuals, teams and organizations' },
      ] satisfies Fact[],
      linkedin: { label: 'Rod on LinkedIn', href: site.social.linkedin },
    },
  },

  numbers: {
    title: 'The short version',
    items: [
      {
        value: 30,
        suffix: '+',
        label: 'years of executive leadership',
      },
      {
        value: 0,
        label: 'ways to work together',
        detail: 'Tailored support for leaders, teams and organizations',
      },
      {
        value: 4,
        label: 'kinds of client',
        detail: 'Executives, individuals, teams and whole organizations',
      },
    ] satisfies Stat[],
  },

  career: {
    eyebrow: 'Experience',
    title: 'Where the experience comes from',
    lead: 'Three decades of leadership, distilled into the advice and coaching Rod offers today.',
    // DRAFT: chapters are drawn from the plan's areas of experience, not from
    // Rod's CV. Replace with real roles, organizations and years.
    chapters: [
      {
        period: 'Foundations',
        title: 'Building a career in life sciences',
        body: 'Rod learned early how science, regulation and people have to move together for anything to reach the patients it is meant for.',
        tags: ['Life sciences'],
      },
      {
        period: 'Senior leadership',
        title: 'Leading strategy and stakeholder engagement',
        body: 'Shaping strategy, engaging thought leaders and building the cross-functional relationships that let complex organizations act as one.',
        tags: ['Strategy', 'Stakeholder engagement'],
      },
      {
        period: 'Executive leadership',
        title: 'Transforming how organizations perform',
        body: 'Leading business transformation, redesigning operating models and raising organizational performance through periods of real change.',
        tags: ['Business transformation', 'Organizational performance'],
      },
      {
        period: 'Throughout',
        title: 'Coaching leaders when it matters most',
        body: 'Alongside every role, coaching executives and teams through high-stakes decisions, transitions and turnarounds.',
        tags: ['High-stakes coaching'],
      },
      {
        period: 'Today',
        title: 'Founding Tailored Transformations',
        body: 'Bringing it all together in one practice: advising, coaching, team building and speaking, tailored to each client.',
        current: true,
      },
    ] satisfies Chapter[],
  },

  approach: {
    eyebrow: 'Approach',
    title: 'Tailored isn’t a tagline. It’s the',
    titleEmphasis: 'method.',
    // DRAFT: the tailoring metaphor is ours, not from the plan. Confirm with Rod.
    lead: 'Good tailoring starts with careful measurement and ends with something that fits one person. Good advice works the same way.',
    steps: [
      {
        word: 'Measure',
        title: 'Listen before advising',
        body: 'Understand the people, pressures and goals before offering a single recommendation.',
      },
      {
        word: 'Shape',
        title: 'Design around you',
        body: 'Choose the right mix of advising, coaching, team work or speaking for where you are now.',
      },
      {
        word: 'Fit',
        title: 'Work alongside',
        body: 'Stay close as the plan meets reality, adjusting with you instead of handing over a report.',
      },
      {
        word: 'Refine',
        title: 'Measure the impact',
        body: 'Look honestly at what changed and keep refining until intent has become impact.',
      },
    ] satisfies ApproachStep[],
  },

  closing: {
    title: 'Let’s talk about what you want to',
    titleEmphasis: 'transform.',
    body: 'Every engagement starts with a conversation about where you are and where you want to go.',
    ctas: [
      { label: 'Request a consultation', href: '/contact', variant: 'primary' },
      {
        label: 'Connect on LinkedIn',
        href: site.social.linkedin,
        variant: 'secondary',
        icon: 'linkedin',
      },
    ] satisfies Cta[],
  },
} as const;

export type AboutContent = typeof about;
