import { cacheLife, cacheTag } from 'next/cache';
import { site } from './site';
import type { Service } from './types';

/**
 * The five service categories.
 *
 * Services will become admin-editable. Components never import
 * `staticServices` directly: they call `getServices()` / `getService()`.
 * When the backend endpoint exists, change only the body of `getServices()`:
 *
 *   'use cache';
 *   cacheTag('services');
 *   cacheLife('max');
 *   const res = await fetch(`${process.env.API_URL}/services`);
 *   return ((await res.json()) as Service[]).sort((a, b) => a.order - b.order);
 *
 * and call `revalidateTag('services', 'max')` (or `updateTag('services')`)
 * after an admin save. The cache directive and tag are already in place.
 *
 * Copy sources:
 *   SOURCE: business plan (titles, taglines, "Services include", ideal clients,
 *           speaking topics) and the plan's offer list (format names and lengths,
 *           with prices left out: the site has no public pricing).
 *   PLACEHOLDER: the swatch photos in public/images/services/ (alt text is DRAFT).
 *   DRAFT:  written by us to fill the layout (summary, fit, needs, approach,
 *           outcomes, seo, format summaries). Needs Rod's sign-off.
 */
const staticServices: Service[] = [
  {
    slug: 'executive-organizational-advising',
    title: 'Executive & Organizational Advising',
    shortTitle: 'Advising',
    // SOURCE
    tagline: 'Helping leaders make better decisions and organizations move faster.',
    audience:
      'Executive teams, growth organizations, founder-led companies, nonprofits and enterprises navigating change.',
    icon: 'compass',
    order: 1,
    // PLACEHOLDER: soft stand-in photo. Replace the file (portrait, ~4:5) and set placeholder: false.
    image: {
      src: '/images/services/executive-organizational-advising.jpg',
      alt: 'Rod Taylor advising an executive team',
      width: 1200,
      height: 1500,
      placeholder: true,
    },
    // DRAFT
    summary:
      'A senior thinking partner for the decisions that shape your organization. Rod brings more than 30 years of executive leadership to strategy, alignment and change, so leaders can decide with confidence and teams can act on it.',
    // DRAFT
    fit: 'A sounding board for a big decision, a strategy that needs to move, or a change that has stalled.',
    // DRAFT
    needs: [
      'A decision too important to make alone, and too sensitive to share widely.',
      'A strategy that reads well on paper but is not moving the organization.',
      'A leadership team pulling in slightly different directions.',
      'Change that started with energy and has lost its way.',
    ],
    // DRAFT
    approach: [
      {
        title: 'Understand the decision',
        body: 'We start with what is really at stake: the people, the pressures and the options on the table.',
      },
      {
        title: 'Shape the path',
        body: 'Together we test the options, sharpen the strategy and agree what “good” looks like.',
      },
      {
        title: 'Stay through execution',
        body: 'Regular sessions keep momentum, surface what is stuck and adjust the plan as it meets reality.',
      },
    ],
    // SOURCE
    offerings: {
      heading: 'Services include',
      items: [
        'Executive advisory and decision support',
        'Strategic planning, development and execution',
        'Organizational effectiveness and alignment',
        'Business transformation initiatives',
        'Leadership team effectiveness',
        'Change navigation and execution support',
        'Board and senior leadership advisory services',
      ],
    },
    // SOURCE (names, lengths, includes) + DRAFT (summaries)
    formats: [
      {
        name: 'Executive strategy session',
        length: '90 minutes',
        summary: 'One focused working session on a single decision or challenge.',
        includes: ['Pre-read', 'Working session', 'Written summary and recommendations'],
      },
      {
        name: 'Advisory retainer',
        length: '2–4 meetings a month',
        summary: 'An ongoing advisor in your corner as decisions come up.',
        includes: [
          'Scheduled sessions',
          'Limited async access',
          'Decision support',
          'Light document review',
        ],
      },
      {
        name: 'Strategic initiative advisory',
        length: 'Defined project',
        summary: 'Guidance through one initiative from start to finish.',
        includes: ['Transformation roadmap', 'Operating model', 'Strategic planning'],
      },
    ],
    // SOURCE
    idealClients: [
      'Executive teams',
      'Growth organizations',
      'Founder-led companies',
      'Nonprofits',
      'Enterprises navigating change',
    ],
    // DRAFT
    outcomes: [
      'Clear, confident decisions, made faster',
      'A strategy the whole leadership team can explain',
      'Priorities that hold when pressure rises',
      'Change that keeps its momentum',
    ],
    // DRAFT
    seo: {
      title: 'Executive & Organizational Advising | Tailored Transformations',
      description:
        'Executive advisory, strategic planning, organizational alignment and change support from Rod Taylor, drawing on more than 30 years of executive leadership.',
    },
  },
  {
    slug: 'life-sciences-advising',
    title: 'Life Sciences Specialty Advising',
    shortTitle: 'Life sciences',
    // SOURCE
    tagline: 'Specialized expertise for organizations operating in healthcare and life sciences.',
    audience: 'Pharma, biotech, medtech, healthcare services and health innovation organizations.',
    icon: 'flask',
    order: 2,
    // PLACEHOLDER: soft stand-in photo. Replace the file (portrait, ~4:5) and set placeholder: false.
    image: {
      src: '/images/services/life-sciences-advising.jpg',
      alt: 'Life sciences leaders in a strategy working session',
      width: 1200,
      height: 1500,
      placeholder: true,
    },
    // DRAFT
    summary:
      'Deep, practical experience from inside the industry. Rod helps life sciences organizations engage thought leaders, strengthen medical affairs and build operating models that work across functions.',
    // DRAFT
    fit: 'An experienced partner for thought leader engagement, medical affairs or a cross-functional operating model.',
    // DRAFT
    needs: [
      'Thought leader relationships that feel transactional rather than strategic.',
      'Medical affairs asked to do more, with the same people.',
      'Functions that work hard but not quite together.',
      'Governance that slows the work down instead of guiding it.',
    ],
    // DRAFT
    approach: [
      {
        title: 'Map the landscape',
        body: 'We look at your stakeholders, functions and ways of working as they really are today.',
      },
      {
        title: 'Design what fits',
        body: 'Strategy, operating model and governance built for your science, your stage and your people.',
      },
      {
        title: 'Embed and execute',
        body: 'Hands-on support until the new way of working runs on its own.',
      },
    ],
    // SOURCE
    offerings: {
      heading: 'Services include',
      items: [
        'Thought leader engagement strategy and execution excellence',
        'Medical affairs advisory services',
        'Cross-functional operating models',
        'Strategic communications and engagement planning',
        'Governance and execution frameworks',
      ],
    },
    // SOURCE (names, lengths, includes) + DRAFT (summaries)
    formats: [
      {
        name: 'Executive advisory',
        length: 'Monthly',
        summary: 'Ongoing senior guidance for life sciences leaders.',
        includes: [
          'Thought leader strategy',
          'Medical affairs advisory',
          'Cross-functional alignment',
          'Governance guidance',
        ],
      },
      {
        name: 'Focused project engagement',
        length: '6–10 weeks',
        summary: 'A defined piece of work with a clear finish line.',
        includes: ['Stakeholder strategy', 'Advisory board redesign', 'Operating model'],
      },
      {
        name: 'Fractional strategic leadership',
        length: '1–2 days a week',
        summary: 'Senior leadership capacity, embedded in your team.',
      },
    ],
    // SOURCE
    idealClients: [
      'Pharma',
      'Biotech',
      'Medtech',
      'Healthcare services',
      'Health innovation organizations',
    ],
    // DRAFT
    outcomes: [
      'Thought leader engagement with clear purpose and measurable value',
      'Medical affairs focused on the work that matters most',
      'Functions aligned around one operating model',
      'Governance that speeds decisions up',
    ],
    // DRAFT
    seo: {
      title: 'Life Sciences Advising | Tailored Transformations',
      description:
        'Thought leader engagement, medical affairs advisory, operating models and governance for pharma, biotech, medtech and healthcare organizations.',
    },
  },
  {
    slug: 'executive-individual-coaching',
    title: 'Executive & Individual Coaching',
    shortTitle: 'Coaching',
    // SOURCE
    tagline:
      'Helping leaders and individuals achieve clarity, growth and sustainable transformation.',
    audience:
      'Executives, emerging leaders, professionals in transition and individuals seeking intentional growth.',
    icon: 'sprout',
    order: 3,
    // PLACEHOLDER: soft stand-in photo. Replace the file (portrait, ~4:5) and set placeholder: false.
    image: {
      src: '/images/services/executive-individual-coaching.jpg',
      alt: 'A one-to-one coaching conversation',
      width: 1200,
      height: 1500,
      placeholder: true,
    },
    // DRAFT
    summary:
      'Coaching informed by executive experience, not just coaching theory. Rod works one to one with leaders and individuals to get clear on what matters, build new habits and follow through.',
    // DRAFT
    fit: 'One-to-one support to grow as a leader, navigate a career transition or get clear on what comes next.',
    // DRAFT
    needs: [
      'A new role that asks more of you than the last one did.',
      'A career crossroads, and no clear sense of which way to go.',
      'Goals you care about that keep slipping down the list.',
      'Feedback you have heard before and want to finally act on.',
    ],
    // DRAFT
    approach: [
      {
        title: 'Get clear',
        body: 'We define where you are, where you want to be and what is really in the way.',
      },
      {
        title: 'Build the plan',
        body: 'Concrete goals and small, deliberate practices that fit your actual week.',
      },
      {
        title: 'Follow through',
        body: 'Regular sessions, honest accountability and support between them.',
      },
    ],
    // SOURCE
    offerings: {
      heading: 'Services include',
      items: [
        'Executive coaching',
        'Leadership development',
        'Career transition coaching',
        'Personal and professional growth coaching',
        'Performance and accountability coaching',
        'Individual transformation and goal alignment',
      ],
    },
    // SOURCE (names, lengths, includes) + DRAFT (summaries)
    formats: [
      {
        name: 'Executive coaching',
        length: 'Two sessions a month',
        summary: 'For leaders stepping up, stepping in or leading through change.',
        includes: ['Two sessions a month', 'Goal tracking', 'Email support'],
      },
      {
        name: 'Individual growth coaching',
        length: 'Two sessions a month',
        summary: 'For individuals ready to grow on purpose, personally or professionally.',
      },
    ],
    // SOURCE
    idealClients: [
      'Executives',
      'Emerging leaders',
      'Professionals in transition',
      'Individuals seeking intentional growth',
    ],
    // DRAFT
    outcomes: [
      'Clarity about what you want and why',
      'Leadership habits that last beyond the engagement',
      'A confident next step in your career',
      'Goals that actually get done',
    ],
    // DRAFT
    seo: {
      title: 'Executive & Individual Coaching | Tailored Transformations',
      description:
        'Executive coaching, leadership development and career transition coaching from Rod Taylor, informed by more than 30 years of executive experience.',
    },
  },
  {
    slug: 'team-building',
    title: 'Transformational Team Building',
    shortTitle: 'Team building',
    // SOURCE
    tagline: 'Building stronger teams that trust more, align faster and perform better.',
    audience:
      'Leadership teams, departments, cross-functional groups and organizations undergoing change.',
    icon: 'users',
    order: 4,
    // PLACEHOLDER: soft stand-in photo. Replace the file (portrait, ~4:5) and set placeholder: false.
    image: {
      src: '/images/services/team-building.jpg',
      alt: 'A leadership team working together at an offsite',
      width: 1200,
      height: 1500,
      placeholder: true,
    },
    // DRAFT
    summary:
      'Team building that changes how a team works on Monday, not just how it feels on the day. Assessments, workshops and retreats designed around your team and the work in front of it.',
    // DRAFT
    fit: 'A team that needs to trust more, communicate better or align around what comes next.',
    // DRAFT
    needs: [
      'Talented people who do not yet work as a team.',
      'Meetings that end with nods and no decisions.',
      'A merger, reorganization or new leader that reset the dynamics.',
      'An offsite you want to matter after everyone gets home.',
    ],
    // DRAFT
    approach: [
      {
        title: 'Diagnose',
        body: 'Assessments and conversations show how the team really works today.',
      },
      {
        title: 'Design the experience',
        body: 'Workshops or retreats built around your goals, not a standard agenda.',
      },
      {
        title: 'Make it stick',
        body: 'Clear commitments, follow-up and accountability once the session ends.',
      },
    ],
    // SOURCE
    offerings: {
      heading: 'Services include',
      items: [
        'Team assessments and diagnostics',
        'Team effectiveness workshops',
        'Leadership retreats and offsites',
        'Communication and collaboration development',
        'Accountability and performance culture',
        'Trust-building experiences',
        'Facilitation and strategic alignment sessions',
      ],
    },
    // SOURCE (names, lengths) + DRAFT (summaries)
    formats: [
      {
        name: 'Half-day workshop',
        length: 'Half a day',
        summary: 'A focused session on one team challenge.',
      },
      {
        name: 'Full-day leadership workshop',
        length: 'One day',
        summary: 'Deeper work on trust, alignment and how the team operates.',
      },
      {
        name: 'Retreat facilitation',
        length: 'One or more days',
        summary: 'Design and facilitation of leadership retreats and offsites.',
      },
    ],
    // SOURCE
    idealClients: [
      'Leadership teams',
      'Departments',
      'Cross-functional groups',
      'Organizations undergoing change',
    ],
    // DRAFT
    outcomes: [
      'Higher trust and more honest conversations',
      'Faster alignment on priorities',
      'Clear roles, ownership and accountability',
      'A team that performs better under pressure',
    ],
    // DRAFT
    seo: {
      title: 'Transformational Team Building | Tailored Transformations',
      description:
        'Team assessments, effectiveness workshops, leadership retreats and facilitation that help teams trust more, align faster and perform better.',
    },
  },
  {
    slug: 'speaking',
    title: 'Speaking',
    shortTitle: 'Speaking',
    // SOURCE
    tagline: 'Engaging audiences with practical insights that inspire action.',
    audience: 'Keynotes, workshops, retreats, panels and leadership events.',
    icon: 'mic',
    order: 5,
    // PLACEHOLDER: soft stand-in photo. Replace the file (portrait, ~4:5) and set placeholder: false.
    image: {
      src: '/images/services/speaking.jpg',
      alt: 'Rod Taylor speaking to an audience',
      width: 1200,
      height: 1500,
      placeholder: true,
    },
    // DRAFT
    summary:
      'Talks drawn from three decades of leading through change. Rod speaks about transformation, teams and influence with practical stories audiences can use the next morning.',
    // DRAFT
    fit: 'A speaker for a keynote, leadership event, workshop or panel who leaves the room ready to act.',
    // DRAFT
    needs: [
      'An event that needs a speaker with real executive experience.',
      'A leadership meeting that should energize, not just inform.',
      'A team in the middle of change that needs perspective.',
      'A conference panel looking for a practical voice.',
    ],
    // DRAFT
    approach: [
      {
        title: 'Learn the room',
        body: 'We talk about your audience, your goals and what they should leave with.',
      },
      {
        title: 'Tailor the talk',
        body: 'Stories and ideas chosen for your people, your industry and your moment.',
      },
      {
        title: 'Spark action',
        body: 'Practical takeaways, and an optional workshop to put them to work.',
      },
    ],
    // SOURCE
    offerings: {
      heading: 'Speaking topics',
      items: [
        'Leading Through Transformation',
        'Building High-Performance Teams',
        'Strategic Influence',
        'Leading Through Change',
        'Leadership That Moves Organizations Forward',
        'Lessons from Executive Leadership and Reinvention',
      ],
    },
    // SOURCE (names) + DRAFT (length labels, summaries)
    formats: [
      {
        name: 'Keynote',
        length: 'Main stage',
        summary: 'An opening or closing talk that sets the tone for the event.',
      },
      {
        name: 'Workshop + keynote',
        length: 'Talk, then practice',
        summary: 'A keynote followed by a hands-on session to apply the ideas.',
      },
      {
        name: 'Internal corporate events',
        length: 'Your team',
        summary: 'Leadership meetings, kick-offs and retreats inside your organization.',
      },
      {
        name: 'Industry events and panels',
        length: 'Your audience',
        summary: 'Conferences, panels and professional gatherings.',
      },
    ],
    // DRAFT: the plan lists formats, not audiences, for speaking
    idealClients: [
      'Corporate leadership teams',
      'Industry conferences',
      'Professional associations',
      'Leadership retreats',
      'Panels and forums',
    ],
    // DRAFT
    outcomes: [
      'An audience that leaves with ideas they can use',
      'Shared language for leading through change',
      'Energy and focus for the work ahead',
      'A talk shaped around your event, not reused from the last one',
    ],
    // DRAFT
    seo: {
      title: 'Speaking: Keynotes and Workshops | Tailored Transformations',
      description:
        'Keynotes, workshops and panels from Rod Taylor on leading through transformation, high-performance teams and strategic influence.',
    },
  },
];

/** All services, in display order. The only place that knows where they come from. */
export async function getServices(): Promise<Service[]> {
  'use cache';
  cacheTag('services');
  cacheLife('max');
  return [...staticServices].sort((a, b) => a.order - b.order);
}

/** One service by slug, or null (the page then shows not-found). */
export async function getService(slug: string): Promise<Service | null> {
  const services = await getServices();
  return services.find((s) => s.slug === slug) ?? null;
}

/** Two-digit display number from the order: 1 -> "01". */
export function serviceNumber(service: Pick<Service, 'order'>) {
  return String(service.order).padStart(2, '0');
}

export function serviceHref(service: Pick<Service, 'slug'>) {
  return `/services/${service.slug}`;
}

/**
 * Consultation link that names the service, so the contact form can
 * preselect "Service of interest" (the contact page reads ?service=).
 */
export function consultHref(service: Pick<Service, 'slug'>) {
  return `${site.primaryCta.href}?service=${encodeURIComponent(service.slug)}`;
}
