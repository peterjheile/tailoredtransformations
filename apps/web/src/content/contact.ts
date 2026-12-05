import type { IconName } from './types';

/**
 * Copy for /contact: page text, every form label, hint and message.
 * Contact details themselves (email, phone, LinkedIn, hours) live in site.ts.
 *
 * SOURCE = from the scope document ("Features and Provisions List").
 * DRAFT  = written by us to fill the design, needs Rod's sign-off.
 *
 * Tokens in braces ({name}, {email}, {max} ...) are filled in by the components.
 */

/** Value sent when the visitor picks "Not sure yet" instead of a service. */
export const NOT_SURE = 'not-sure';

export type NextStep = {
  title: string;
  /** Short timing label on the tape measure, e.g. "Within 2 business days". */
  when: string;
  body: string;
};

export type DirectLine = {
  /** Which site.contact / site.social value the row shows. */
  kind: 'email' | 'phone' | 'linkedin' | 'scheduling' | 'location' | 'hours';
  label: string;
  icon: IconName;
  /** Text for links that have no visible value of their own (LinkedIn, scheduling). */
  linkText?: string;
};

export const contactPage = {
  meta: {
    title: 'Contact | Tailored Transformations',
    // DRAFT
    description:
      'Start a conversation with Rod Taylor about executive advising, life sciences strategy, coaching, team building or speaking.',
  },

  hero: {
    eyebrow: 'Contact',
    // DRAFT (scope: "Short invitation to begin a conversation")
    title: 'Every transformation begins with a',
    titleEmphasis: 'conversation.',
    // DRAFT
    lead: 'Tell Rod a little about where you are and where you want to be. Every message gets a personal reply, never an automated sequence.',
    /** Shown beside the reply promise. DRAFT: confirm Rod can keep it. */
    responseTime: 'Replies within two business days',
  },

  direct: {
    title: 'Prefer to reach out directly?',
    // SOURCE: email, phone (when approved), LinkedIn, optional scheduling link
    lines: [
      { kind: 'email', label: 'Email', icon: 'mail' },
      { kind: 'phone', label: 'Phone', icon: 'phone' },
      { kind: 'linkedin', label: 'LinkedIn', icon: 'linkedin', linkText: 'Connect with Rod' },
      {
        kind: 'scheduling',
        label: 'Book a time',
        icon: 'calendar',
        linkText: 'Pick a slot that suits you',
      },
      { kind: 'location', label: 'Where', icon: 'map-pin' },
      { kind: 'hours', label: 'Hours', icon: 'clock' },
    ] satisfies DirectLine[],
  },

  form: {
    title: 'Start the conversation',
    // DRAFT
    intro: 'About two minutes. Everything is required unless it says optional.',
    optional: 'Optional',
    sections: {
      you: 'About you',
      need: 'What brings you here',
      message: 'Your message',
    },
    // SOURCE: field list from the scope document
    fields: {
      name: { label: 'Your name', placeholder: 'First and last name' },
      email: { label: 'Email', placeholder: 'you@company.com' },
      phone: { label: 'Phone', placeholder: '(555) 010-0000' },
      organization: { label: 'Organization', placeholder: 'Company or team' },
      service: {
        label: 'Service of interest',
        // DRAFT
        hint: 'Pick the closest fit. Not sure yet is a perfectly good answer: finding the fit is what the first conversation is for.',
        notSure: 'Not sure yet',
        notSureNote: "We'll find it together",
        /** Shown when the visitor arrived from a service page (?service=slug). */
        preselected: 'Selected from the page you were on. Change it anytime.',
      },
      message: {
        // SOURCE: "Message describing how Tailored Transformations can help"
        label: 'How can Tailored Transformations help?',
        placeholder: 'A few lines are plenty. What is changing, and what is at stake?',
        /** "{count} / {max}" under the box. */
        counter: '{count} / {max}',
      },
      contactMethod: {
        // DRAFT: not in the scope list. Drop it if Rod only replies by email.
        label: 'Best way to reach you',
        options: { email: 'Email', phone: 'Phone' },
      },
      consent: {
        // SOURCE: "Privacy acknowledgment". DRAFT wording.
        label:
          'I agree that Tailored Transformations may use these details to reply to my inquiry, as described in the',
        linkText: 'Privacy Policy',
        href: '/privacy-policy',
      },
    },
    /**
     * "Helpful to include" prompt under the message box, by service slug.
     * DRAFT. Services the admin adds later fall back to `default`.
     */
    prompts: {
      default:
        'Helpful to include: your role, your organization, and what you would like to be different six months from now.',
      [NOT_SURE]:
        'Helpful to include: what is changing for you or your organization, and what you have already tried.',
      'executive-organizational-advising':
        'Helpful to include: the decision or transformation in front of you, who is involved, and your timeline.',
      'life-sciences-advising':
        'Helpful to include: your stage (research, clinical, commercial), the strategic question, and who needs to align.',
      'executive-individual-coaching':
        'Helpful to include: your role, the transition or goal you are working on, and how you like to be supported.',
      'team-building':
        'Helpful to include: the team, its size, what is getting in the way, and any offsite or retreat dates.',
      speaking:
        'Helpful to include: the event, date, location, audience size and the format (keynote, panel, workshop).',
    } as Record<string, string>,

    submit: 'Send inquiry',
    submitting: 'Sending…',
    // DRAFT: confirm this matches how inquiries are really handled
    reassurance: 'Your details are used only to reply to you. No mailing lists, ever.',

    /** Banner messages above the form. */
    status: {
      invalid: {
        title: 'A few details need another look.',
        body: 'Fix the fields listed below and send it again.',
      },
      rateLimited: {
        title: 'That was a lot of messages in a short time.',
        body: 'Please wait a few minutes and try again, or email {email} directly.',
      },
      unavailable: {
        title: "Your message didn't go through.",
        body: 'Something went wrong on our side and nothing you typed was lost. Try again in a moment, or email {email} directly.',
      },
    },

    /** Inline field errors (client and server use the same text). */
    errors: {
      nameRequired: 'Please tell us your name.',
      nameTooLong: 'That name is longer than we can store (100 characters).',
      emailRequired: 'Please enter your email address so Rod can reply.',
      emailInvalid: 'That email address doesn’t look right. Check for typos, like a missing "@".',
      phoneInvalid: 'Enter a phone number with at least 7 digits, or leave it blank.',
      phoneNeeded: 'Add a phone number, or choose email as the best way to reach you.',
      organizationTooLong: 'Please keep this under 120 characters.',
      serviceInvalid: 'Please choose one of the options.',
      messageRequired: 'Please add a short message.',
      messageTooShort:
        'A little more detail helps Rod prepare. Please write at least {min} characters.',
      messageTooLong: 'Please keep your message under {max} characters.',
      consentRequired: 'Please confirm you agree, so we can use your details to reply.',
    },
  },

  success: {
    // DRAFT
    eyebrow: 'Message received',
    title: 'Thank you, {name}.',
    body: 'Your message is with Rod. Expect a personal reply at {email} within two business days.',
    meanwhile: 'In the meantime',
    links: [
      { label: 'Meet Rod', href: '/about' },
      { label: 'Explore the services', href: '/services' },
    ],
    again: 'Send another message',
  },

  next: {
    eyebrow: 'What happens next',
    // DRAFT
    title: 'From a first note to a plan cut to',
    titleEmphasis: 'fit.',
    // DRAFT: timings need Rod's confirmation
    steps: [
      {
        title: 'You reach out',
        when: 'Today',
        body: 'A few lines are enough. Share what is changing and what is at stake.',
      },
      {
        title: 'A personal reply',
        when: 'Within 2 business days',
        body: 'Rod reads every message personally and replies with a few times to talk.',
      },
      {
        title: 'A first conversation',
        when: '30 minutes',
        body: 'An unhurried call to understand your context, your goals and your constraints.',
      },
      {
        title: 'A tailored proposal',
        when: 'Within a week',
        body: 'If there is a fit, a recommendation shaped around you. Nothing off the rack.',
      },
    ] satisfies NextStep[],
  },
} as const;

export type ContactPageContent = typeof contactPage;

/** Fills {tokens} in a content string. */
export function fill(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}
