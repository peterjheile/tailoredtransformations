import type { Cta, Link } from './types';

/**
 * Site-wide content: brand name, navigation, contact details, footer.
 * Used by the header, footer and any page that needs contact info.
 */
export const site = {
  name: 'Tailored Transformations',
  legalName: 'Tailored Transformations LLC',
  tagline: 'Advising · Coaching · Inspiring',
  description:
    'Executive advisory, life sciences expertise, coaching, team transformation and speaking, led by Rod Taylor.',
  url: 'https://www.example.com', // PLACEHOLDER: production domain

  nav: [
    { label: 'About', href: '/about' },
    { label: 'Services', href: '/services' },
    { label: 'Contact', href: '/contact' },
  ] satisfies Link[],

  /** The consultation button used in the header and closing sections. */
  primaryCta: { label: 'Request a consultation', href: '/contact' } satisfies Cta,

  contact: {
    email: 'hello@example.com', // PLACEHOLDER: needs Rod's approval for public use
    phone: '(555) 010-0000', // PLACEHOLDER: needs Rod's approval for public use
    location: 'Serving clients nationwide', // PLACEHOLDER
    hours: 'Monday to Friday, 9am to 5pm ET', // PLACEHOLDER: Rod's working hours and time zone
    /**
     * Optional booking link (Calendly, Cal.com, Microsoft Bookings ...).
     * Leave empty to hide the "Book a time" option on /contact.
     */
    schedulingUrl: '' as string, // PLACEHOLDER: only if Rod uses a scheduling service
  },

  social: {
    linkedin: 'https://www.linkedin.com/', // PLACEHOLDER: Rod's profile URL
  },

  footer: {
    blurb:
      'Strategic advising, coaching, team building and speaking that help leaders and organizations transform intent into impact.',
    legal: [{ label: 'Privacy Policy', href: '/privacy-policy' }] satisfies Link[],
  },
} as const;

export type Site = typeof site;
