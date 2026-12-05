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
  | 'phone'
  | 'map-pin'
  | 'clock'
  | 'calendar';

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

/** One way to engage a service, e.g. a 90-minute strategy session. */
export type ServiceFormat = {
  name: string;
  /** Length or rhythm, e.g. "90 minutes", "Monthly", "6–10 weeks". No prices: the site has no public pricing. */
  length: string;
  summary: string;
  /** Optional short list of what the format includes. */
  includes?: string[];
};

/** One step of how the service helps (shown on a tape-measure line). */
export type ServiceStep = {
  title: string;
  body: string;
};

/**
 * A service category. Mirrors what the backend will return later, so keep
 * it plain JSON: strings, numbers and arrays only, no JSX or functions.
 * The admin will edit every field except `slug` (which is the URL).
 */
export type Service = {
  /** URL segment: /services/[slug]. Change it only with a redirect. */
  slug: string;
  title: string;
  /** Short name for breadcrumbs, labels and "Talk to Rod about …". */
  shortTitle: string;
  /** One-line promise, shown on cards and under the page title. */
  tagline: string;
  /** Who it is for, as one sentence (home cards). */
  audience: string;
  icon: IconName;
  /** Display order (admin-controlled later). */
  order: number;
  /**
   * Optional photo shown inside the service's fabric swatch on /services.
   * Without one, the swatch draws its woven pattern. From the backend this
   * will be the uploaded file's URL (allow its host in next.config images.remotePatterns).
   */
  image?: ImageAsset;

  /** Two or three sentences introducing the service. */
  summary: string;
  /** "If you need …" line for the fit guide on /services. */
  fit: string;
  /** Problems or needs the service addresses. */
  needs: string[];
  /** How Tailored Transformations helps, as three or four steps. */
  approach: ServiceStep[];
  /** What the service covers. Heading differs per service ("Services include", "Speaking topics"). */
  offerings: { heading: string; items: string[] };
  /** Engagement formats. */
  formats: ServiceFormat[];
  /** Ideal clients, one per chip. */
  idealClients: string[];
  /** Expected outcomes. */
  outcomes: string[];
  /** Page title and meta description for /services/[slug]. */
  seo: { title: string; description: string };
};
