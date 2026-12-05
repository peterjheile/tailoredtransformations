'use client';

import { motion } from 'motion/react';
import { duration, ease } from '@/lib/motion';
import { cn } from '@/lib/utils';

type TapeMeasureProps = {
  /** How many numbered inches to print. Extra ones are clipped. */
  marks?: number;
  /** Unroll when the page loads (hero) instead of when scrolled into view. */
  onMount?: boolean;
  className?: string;
};

/**
 * A strip of apricot tailor's tape with ticks and numbers that unrolls from
 * the left. Decorative; size and tilt it with className.
 */
export function TapeMeasure({ marks = 24, onMount = false, className }: TapeMeasureProps) {
  const shown = { clipPath: 'inset(0 0% 0 0)' };
  return (
    <motion.div
      aria-hidden="true"
      initial={{ clipPath: 'inset(0 100% 0 0)' }}
      {...(onMount
        ? { animate: shown }
        : { whileInView: shown, viewport: { once: true, margin: '-10% 0px' } })}
      transition={{ duration: duration.reveal * 2, ease: ease.brand, delay: onMount ? 0.4 : 0 }}
      className={cn(
        'pointer-events-none relative h-8 overflow-hidden rounded-[3px] bg-highlight text-highlight-foreground shadow-sm',
        className,
      )}
    >
      <div className="absolute inset-x-0 top-0 h-full bg-ruler opacity-45 [background-position:left_top] [transform:scaleY(-1)]" />
      <div className="absolute inset-0 flex">
        {Array.from({ length: marks }, (_, i) => (
          <span
            key={i}
            className="w-(--ruler-step-major) shrink-0 pt-[0.35rem] pl-1 font-mono text-[0.625rem] leading-none tabular-nums"
          >
            {i + 1}
          </span>
        ))}
      </div>
      <div className="absolute inset-0 bg-grain opacity-20 mix-blend-multiply" />
    </motion.div>
  );
}
