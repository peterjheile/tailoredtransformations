import { useId } from 'react';
import Image from 'next/image';
import type { IconName, ImageAsset } from '@/content/types';
import { cn } from '@/lib/utils';
import { Icon } from './icon';
import { PlaceholderTag } from './placeholder-tag';

/**
 * Fabric swatches: the Services page's stand-in imagery. Each service gets a
 * cloth (ground colour + woven pattern) by position, so a service added by
 * the admin later still gets one without a new field. Colours are theme
 * tokens; the pattern is drawn in currentColor.
 */
const cloths = [
  {
    pattern: 'pinstripe',
    ground: 'bg-brand',
    ink: 'text-brand-foreground',
    weave: 'text-brand-foreground/25',
  },
  {
    pattern: 'herringbone',
    ground: 'bg-inverse',
    ink: 'text-inverse-foreground',
    weave: 'text-inverse-brand/30',
  },
  {
    pattern: 'birdseye',
    ground: 'bg-highlight',
    ink: 'text-highlight-foreground',
    weave: 'text-highlight-foreground/25',
  },
  {
    pattern: 'gingham',
    ground: 'bg-brand-subtle',
    ink: 'text-brand-subtle-foreground',
    weave: 'text-brand/20',
  },
  {
    pattern: 'basketweave',
    ground: 'bg-foreground',
    ink: 'text-background',
    weave: 'text-background/20',
  },
] as const;

type Pattern = (typeof cloths)[number]['pattern'];

/** The cloth for the nth service (0-based), cycling if there are more than five. */
export function clothFor(index: number) {
  return cloths[((index % cloths.length) + cloths.length) % cloths.length];
}

type SwatchProps = {
  /** 0-based position of the service: picks the cloth. */
  index: number;
  /** Shown on the little fabric tag, e.g. "No. 01". */
  number?: string;
  /** Shown on the tag under the number. */
  label?: string;
  icon?: IconName;
  /** Pinking-shear bottom edge. */
  pinked?: boolean;
  size?: 'sm' | 'lg';
  /**
   * Optional photo shown inside the swatch instead of the woven pattern.
   * The stitching, pinked edge, grain, icon and tag stay as the frame.
   */
  image?: ImageAsset;
  /** next/image sizes, needed with `image`. */
  sizes?: string;
  quality?: number;
  /** Load the photo eagerly (above the fold). */
  priority?: boolean;
  /** Hide the photo from assistive tech too (e.g. the hero's swatch book). */
  decorative?: boolean;
  className?: string;
};

/**
 * A fabric swatch with stitched border, woven pattern (or a photo), grain and
 * a tag. Without a photo it is purely decorative; with one, the photo keeps
 * its alt text unless `decorative`.
 */
export function Swatch({
  index,
  number,
  label,
  icon,
  pinked = true,
  size = 'lg',
  image,
  sizes = '(min-width: 768px) 30vw, 90vw',
  quality = 75,
  priority,
  decorative = false,
  className,
}: SwatchProps) {
  const cloth = clothFor(index);
  const describesPhoto = Boolean(image && !decorative);
  return (
    <div
      aria-hidden={describesPhoto ? undefined : true}
      className={cn(
        'relative isolate overflow-hidden rounded-t-2xl',
        pinked ? 'edge-pinked pb-[calc(var(--pinked-size)/2)]' : 'rounded-b-2xl',
        cloth.ground,
        // on a photo the stitching and icon need the light ink to read
        image ? 'text-inverse-foreground' : cloth.ink,
        className,
      )}
    >
      {image ? (
        <>
          <Image
            src={image.src}
            alt={describesPhoto ? image.alt : ''}
            fill
            sizes={sizes}
            quality={quality}
            priority={priority}
            className="object-cover"
          />
          {/* soft shade so the stitching, icon and tag stay legible on any photo */}
          <div className="pointer-events-none absolute inset-0 bg-linear-to-b from-inverse/15 via-transparent to-inverse/25" />{' '}
        </>
      ) : (
        <Weave pattern={cloth.pattern} className={cn('absolute inset-0 size-full', cloth.weave)} />
      )}
      <div
        className={cn(
          'pointer-events-none absolute inset-0 bg-grain mix-blend-overlay',
          image ? 'opacity-5' : 'opacity-25',
        )}
      />{' '}
      {/* stitching */}
      <div
        className={cn(
          'pointer-events-none absolute rounded-xl border border-dashed border-current opacity-40',
          size === 'lg' ? 'inset-3 sm:inset-4' : 'inset-2',
          pinked && (size === 'lg' ? 'bottom-6 sm:bottom-7' : 'bottom-4'),
        )}
      />
      {icon && (
        <span
          className={cn(
            'absolute grid place-items-center rounded-full border border-current/30',
            size === 'lg' ? 'top-7 right-7 size-14 sm:top-9 sm:right-9' : 'top-4 right-4 size-9',
          )}
        >
          <Icon name={icon} className={size === 'lg' ? 'size-6' : 'size-4'} />
        </span>
      )}
      {image?.placeholder && size === 'lg' && (
        <PlaceholderTag className="top-7 left-7 sm:top-9 sm:left-9" />
      )}
      {(number || label) && (
        <span
          aria-hidden="true"
          className={cn(
            'absolute flex flex-col rounded-md bg-background text-foreground shadow-sm',
            size === 'lg'
              ? 'bottom-10 left-7 gap-0.5 px-4 py-3 sm:bottom-12 sm:left-9'
              : 'top-4 left-4 px-2.5 py-1.5',
          )}
        >
          {number && (
            <span
              className={cn(
                'font-display italic',
                size === 'lg' ? 'text-h3 leading-none' : 'text-body leading-none',
              )}
            >
              {number}
            </span>
          )}
          {label && (
            <span className="font-mono text-eyebrow font-normal text-muted-foreground uppercase">
              {label}
            </span>
          )}
        </span>
      )}
    </div>
  );
}

/** Woven patterns as SVG tiles in currentColor. */
function Weave({ pattern, className }: { pattern: Pattern; className?: string }) {
  const id = useId().replace(/:/g, '');
  const tiles: Record<Pattern, { size: number; node: React.ReactNode }> = {
    pinstripe: {
      size: 12,
      node: <path d="M6 0v12" stroke="currentColor" strokeWidth="1" />,
    },
    herringbone: {
      size: 16,
      node: (
        <path d="M0 12 8 4l8 8M0 16l8-8 8 8" fill="none" stroke="currentColor" strokeWidth="1.25" />
      ),
    },
    birdseye: {
      size: 12,
      node: (
        <>
          <circle cx="3" cy="3" r="1.3" fill="currentColor" />
          <circle cx="9" cy="9" r="1.3" fill="currentColor" />
        </>
      ),
    },
    gingham: {
      size: 24,
      node: (
        <>
          <rect width="12" height="24" fill="currentColor" />
          <rect width="24" height="12" fill="currentColor" />
        </>
      ),
    },
    basketweave: {
      size: 16,
      node: (
        <path
          d="M1 2.5h6M1 5h6M1 7.5h6M10.5 1v6M13 1v6M15.5 1v6M9 10.5h6M9 13h6M9 15.5h6M2.5 9v6M5 9v6M7.5 9v6"
          stroke="currentColor"
          strokeWidth="1"
          strokeLinecap="round"
        />
      ),
    },
  };
  const tile = tiles[pattern];
  return (
    <svg className={className}>
      <defs>
        <pattern id={id} width={tile.size} height={tile.size} patternUnits="userSpaceOnUse">
          {tile.node}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
