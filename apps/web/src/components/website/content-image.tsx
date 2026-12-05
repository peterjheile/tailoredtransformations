import Image from 'next/image';
import type { ImageAsset } from '@/content/types';
import { cn } from '@/lib/utils';
import { PlaceholderTag } from './placeholder-tag';

type ContentImageProps = {
  image: ImageAsset;
  sizes: string;
  priority?: boolean;
  className?: string;
};

/** An image from the content files, filling a box that keeps its ratio. */
export function ContentImage({ image, sizes, priority, className }: ContentImageProps) {
  return (
    <div
      className={cn('relative overflow-hidden bg-muted', className)}
      style={{ aspectRatio: `${image.width} / ${image.height}` }}
    >
      <Image
        src={image.src}
        alt={image.alt}
        fill
        sizes={sizes}
        priority={priority}
        className="object-cover"
      />
      {image.placeholder && <PlaceholderTag />}
    </div>
  );
}
