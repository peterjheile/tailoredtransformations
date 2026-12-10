import type { IconName } from '@/content/types';
import type {
  AdminService,
  AdminServiceImage,
  CreateServiceInput,
  ServiceImageInput,
  UpdateServiceInput,
} from '@/lib/types/admin-service';

/**
 * Form state for the service editor, and the conversions between it and the
 * types the server actions take. Lists carry a `key` so React keeps focus on
 * the right input while rows are added and removed; keys never reach the API.
 */

let keySeed = 0;
export const newKey = () => `row-${++keySeed}`;

export type TextRow = { key: string; value: string };
export type StepRow = { key: string; title: string; body: string };
export type FormatRow = {
  key: string;
  name: string;
  length: string;
  summary: string;
  includes: TextRow[];
};

/**
 * The image as the form sees it.
 * - none: no image
 * - existing: the service's currently stored image
 * - selected: a local file that will be uploaded when saving
 */
export type ImageState =
  | { kind: 'none' }
  | { kind: 'existing'; image: AdminServiceImage }
  | {
      kind: 'selected';
      file: File;
      previewUrl: string;
      width: number;
      height: number;
    };

export type ServiceFormValues = {
  title: string;
  shortTitle: string;
  slug: string;
  icon: IconName;
  tagline: string;
  summary: string;
  audience: string;
  fit: string;
  isPublished: boolean;
  needs: TextRow[];
  approach: StepRow[];
  offeringsHeading: string;
  offerings: TextRow[];
  formats: FormatRow[];
  idealClients: TextRow[];
  outcomes: TextRow[];
  image: ImageState;
  imageAlt: string;
  seoTitle: string;
  seoDescription: string;
};

/** Icons a service can use (the public site's icon set, minus contact and social marks). */
export const serviceIconOptions = [
  { value: 'compass', label: 'Compass' },
  { value: 'flask', label: 'Flask' },
  { value: 'sprout', label: 'Sprout' },
  { value: 'users', label: 'People' },
  { value: 'user', label: 'Person' },
  { value: 'mic', label: 'Microphone' },
  { value: 'briefcase', label: 'Briefcase' },
  { value: 'building', label: 'Building' },
  { value: 'refresh', label: 'Refresh' },
  { value: 'message', label: 'Speech bubble' },
  { value: 'route', label: 'Route' },
] as const satisfies readonly { value: IconName; label: string }[];

export const limits = {
  seoTitle: 60,
  seoDescription: 160,
  slug: 80,
} as const;

const rows = (items: string[] | undefined): TextRow[] =>
  (items ?? []).map((value) => ({ key: newKey(), value }));

/** Starting values: an empty service, or an existing one. New lists start with one blank row. */
export function toFormValues(service?: AdminService): ServiceFormValues {
  if (!service) {
    return {
      title: '',
      shortTitle: '',
      slug: '',
      icon: 'compass',
      tagline: '',
      summary: '',
      audience: '',
      fit: '',
      isPublished: false,
      needs: rows(['']),
      approach: [{ key: newKey(), title: '', body: '' }],
      offeringsHeading: 'Services include',
      offerings: rows(['']),
      formats: [],
      idealClients: rows(['']),
      outcomes: rows(['']),
      image: { kind: 'none' },
      imageAlt: '',
      seoTitle: '',
      seoDescription: '',
    };
  }

  return {
    title: service.title,
    shortTitle: service.shortTitle,
    slug: service.slug,
    icon: service.icon,
    tagline: service.tagline,
    summary: service.summary,
    audience: service.audience,
    fit: service.fit,
    isPublished: service.isPublished,
    needs: rows(service.needs),
    approach: service.approach.map((step) => ({ key: newKey(), ...step })),
    offeringsHeading: service.offerings.heading,
    offerings: rows(service.offerings.items),
    formats: service.formats.map((format) => ({
      key: newKey(),
      name: format.name,
      length: format.length,
      summary: format.summary,
      includes: rows(format.includes),
    })),
    idealClients: rows(service.idealClients),
    outcomes: rows(service.outcomes),
    image: service.image ? { kind: 'existing', image: service.image } : { kind: 'none' },
    imageAlt: service.image?.alt ?? '',
    seoTitle: service.seo.title,
    seoDescription: service.seo.description,
  };
}

/** Turns a title into a URL segment: "Team & Culture" -> "team-culture". */
export function slugify(text: string): string {
  return text
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, limits.slug)
    .replace(/-+$/, '');
}

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const cleanText = (list: TextRow[]) => list.map((row) => row.value.trim()).filter(Boolean);
const isBlankStep = (step: StepRow) => !step.title.trim() && !step.body.trim();
const isBlankFormat = (format: FormatRow) =>
  !format.name.trim() &&
  !format.length.trim() &&
  !format.summary.trim() &&
  cleanText(format.includes).length === 0;

/** Every field except slug, order, image and isPublished, with blank rows dropped. */
function contentFields(values: ServiceFormValues) {
  return {
    title: values.title.trim(),
    shortTitle: values.shortTitle.trim(),
    tagline: values.tagline.trim(),
    audience: values.audience.trim(),
    icon: values.icon,
    summary: values.summary.trim(),
    fit: values.fit.trim(),
    needs: cleanText(values.needs),
    approach: values.approach
      .filter((step) => !isBlankStep(step))
      .map((step) => ({ title: step.title.trim(), body: step.body.trim() })),
    offerings: { heading: values.offeringsHeading.trim(), items: cleanText(values.offerings) },
    formats: values.formats
      .filter((format) => !isBlankFormat(format))
      .map((format) => {
        const includes = cleanText(format.includes);
        return {
          name: format.name.trim(),
          length: format.length.trim(),
          summary: format.summary.trim(),
          ...(includes.length > 0 ? { includes } : {}),
        };
      }),
    idealClients: cleanText(values.idealClients),
    outcomes: cleanText(values.outcomes),
    seo: { title: values.seoTitle.trim(), description: values.seoDescription.trim() },
  };
}

/** Return only the administrator-controlled image metadata. */
function imageForSave(values: ServiceFormValues): ServiceImageInput | undefined {
  if (values.image.kind === 'none') {
    return undefined;
  }

  return {
    alt: values.imageAlt.trim(),
  };
}

export function toCreateInput(values: ServiceFormValues): CreateServiceInput {
  const image = values.image.kind === 'selected' ? imageForSave(values) : undefined;

  return {
    slug: values.slug.trim(),
    ...contentFields(values),
    isPublished: values.isPublished,
    ...(image ? { image } : {}),
  };
}

/**
 * Update payload image behavior:
 * - removed: clear the existing image
 * - unchanged: omit image metadata
 * - alt text edited: update alt text only
 * - selected: upload the selected file with its alt text
 */
export function toUpdateInput(
  values: ServiceFormValues,
  original: AdminService,
): UpdateServiceInput {
  const input: UpdateServiceInput = {
    ...contentFields(values),
    isPublished: values.isPublished,
  };

  if (values.image.kind === 'none' && original.image) {
    input.image = null;
  } else if (values.image.kind === 'selected') {
    input.image = imageForSave(values);
  } else if (values.image.kind === 'existing' && values.imageAlt.trim() !== original.image?.alt) {
    input.image = imageForSave(values);
  }

  return input;
}

export type FormErrors = Partial<Record<string, string>>;

/**
 * Checks before saving. Text fields are always required; the content lists
 * need at least one entry only when the service is being published, so an
 * unfinished draft can still be saved.
 */
export function validate(values: ServiceFormValues, mode: 'create' | 'edit'): FormErrors {
  const errors: FormErrors = {};
  const required = (field: keyof ServiceFormValues, label: string) => {
    const value = values[field];
    if (typeof value === 'string' && !value.trim()) errors[field] = `${label} is required.`;
  };

  required('title', 'Title');
  required('shortTitle', 'Short title');
  required('tagline', 'Tagline');
  required('summary', 'Summary');
  required('audience', 'Audience');
  required('fit', 'Fit line');
  required('seoTitle', 'Page title');
  required('seoDescription', 'Meta description');

  if (mode === 'create') {
    const slug = values.slug.trim();
    if (!slug) errors.slug = 'URL slug is required.';
    else if (!SLUG_PATTERN.test(slug))
      errors.slug = 'Use lowercase letters, numbers and single hyphens only, e.g. team-building.';
    else if (slug.length > limits.slug)
      errors.slug = `Keep the slug under ${limits.slug} characters.`;
  }

  values.approach.forEach((step, index) => {
    if (isBlankStep(step)) return;
    if (!step.title.trim()) errors[`approach.${index}.title`] = 'Give this step a title.';
    if (!step.body.trim()) errors[`approach.${index}.body`] = 'Describe this step.';
  });

  values.formats.forEach((format, index) => {
    if (isBlankFormat(format)) return;
    if (!format.name.trim()) errors[`formats.${index}.name`] = 'Name this format.';
    if (!format.length.trim()) errors[`formats.${index}.length`] = 'Add a length or rhythm.';
    if (!format.summary.trim()) errors[`formats.${index}.summary`] = 'Add a short summary.';
  });

  if (cleanText(values.offerings).length > 0 && !values.offeringsHeading.trim()) {
    errors.offeringsHeading = 'Add a heading for this list.';
  }

  if (values.image.kind !== 'none') {
    const alt = values.imageAlt.trim();

    if (!alt) {
      errors.imageAlt = 'Describe the image for people using screen readers.';
    } else if (alt.length > 250) {
      errors.imageAlt = 'Image alt text must not exceed 250 characters.';
    }
  }

  if (values.isPublished) {
    const needOne = (key: string, count: number, what: string) => {
      if (count === 0)
        errors[key] = `Add at least one ${what} before publishing, or save as a draft.`;
    };
    needOne('needs', cleanText(values.needs).length, 'need');
    needOne('approach', values.approach.filter((step) => !isBlankStep(step)).length, 'step');
    needOne('offerings', cleanText(values.offerings).length, 'item');
    needOne('formats', values.formats.filter((format) => !isBlankFormat(format)).length, 'format');
    needOne('idealClients', cleanText(values.idealClients).length, 'ideal client');
    needOne('outcomes', cleanText(values.outcomes).length, 'outcome');
  }

  return errors;
}

/** Comparable snapshot for "unsaved changes" (ignores row keys and preview URLs). */
export function snapshot(values: ServiceFormValues): string {
  const { image } = values;
  const imageId =
    image.kind === 'existing'
      ? image.image.src
      : image.kind === 'selected'
        ? `file:${image.file.name}`
        : 'none';
  return JSON.stringify({
    ...contentFields(values),
    slug: values.slug,
    isPublished: values.isPublished,
    imageAlt: values.imageAlt,
    imageId,
  });
}
