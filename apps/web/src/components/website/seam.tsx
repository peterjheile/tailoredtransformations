'use client';

import { motion } from 'motion/react';
import { duration, ease } from '@/lib/motion';
import { cn } from '@/lib/utils';

/**
 * A dashed stitching line that sews itself in (a clip reveal, so the
 * dashes never stretch). Colour with text-*, size with className.
 */
export function Seam({ axis = 'x', className }: { axis?: 'x' | 'y'; className?: string }) {
  const hidden = axis === 'x' ? 'inset(0 100% 0 0)' : 'inset(0 0 100% 0)';
  return (
    <motion.div
      aria-hidden="true"
      initial={{ clipPath: hidden }}
      whileInView={{ clipPath: 'inset(0 0% 0% 0)' }}
      viewport={{ once: true, margin: '-15% 0px' }}
      transition={{ duration: duration.reveal * 2.4, ease: ease.inOut }}
      className={cn(
        axis === 'x' ? 'h-0 border-t-2' : 'w-0 border-l-2',
        'border-dashed border-current',
        className,
      )}
    />
  );
}
