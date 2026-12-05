/**
 * Shared content types for the public website.
 * Content lives in plain typed objects so copy and images can be changed
 * without touching components. Keep everything serialisable (strings,
 * numbers, arrays): that way any of it can later come from the backend.
 */

/** Names of icons the website components know how to draw (lucide). */
export type IconName =
  | 'compass'
  | 'flask'
  | 'sprout'
  | 'users'
  | 'mic'
  | 'user'
  | 'briefcase'
  | 'building'
  | 'refresh'
  | 'message'
  | 'route'
  | 'linkedin'
  | 'mail'
  | 'phone';

export type Link = {
  label: string;
  href: string;
};

export type ImageAsset = {
  /** Path under /public, e.g. /images/home/hero.jpg */
  src: string;
  alt: string;
  width: number;
  height: number;
  /** True while the file is a stand-in. Shows a small "Placeholder" tag. */
  placeholder?: boolean;
};

export type Cta = Link & {
  variant?: 'primary' | 'secondary';
  /** Optional icon drawn before the label (e.g. 'linkedin'). */
  icon?: IconName;
};

/** A service category. Mirrors what the backend will return later. */
export type Service = {
  slug: string;
  title: string;
  /** One-line promise, shown on cards. */
  tagline: string;
  /** Who it is for, shown under the tagline. */
  audience: string;
  icon: IconName;
  /** Display order (admin-controlled later). */
  order: number;
};
