import Image from 'next/image';
import type { ImageAsset } from '@/content/types';
import { cn } from '@/lib/utils';
import { PlaceholderTag } from './placeholder-tag';
import { PortraitArt } from './portrait-art';

type PortraitFrameProps = {
  image: ImageAsset;
  /** Initials drawn while the photo is a placeholder. */
  monogram: string;
  sizes: string;
  priority?: boolean;
  className?: string;
};

/**
 * Arch-topped portrait. With a real photo it is a plain cropped image on a
 * dusk gradient. While `image.placeholder` is true no file is loaded:
 * the frame draws a designed stand-in (rings, rising sun, monogram) so the
 * page still looks finished, plus a small tag so nobody ships it by mistake.
 */
export function PortraitFrame({ image, monogram, sizes, priority, className }: PortraitFrameProps) {
  return (
    <div
      className={cn(
        'relative isolate overflow-hidden rounded-t-full rounded-b-2xl bg-(image:--gradient-portrait) shadow-lift',
        className,
      )}
      style={{ aspectRatio: `${image.width} / ${image.height}` }}
    >
      {image.placeholder ? (
        <PortraitArt monogram={monogram} label={image.alt} />
      ) : (
        <Image
          src={image.src}
          alt={image.alt}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover"
        />
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-grain opacity-30 mix-blend-overlay"
      />
      {image.placeholder && (
        <PlaceholderTag
          label="Portrait to come"
          className="top-[9%] left-1/2 -translate-x-1/2 whitespace-nowrap"
        />
      )}
    </div>
  );
}
