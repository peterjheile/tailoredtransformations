'use client';

import { useRef } from 'react';
import { motion, useReducedMotion, useScroll } from 'motion/react';
import { duration, ease } from '@/lib/motion';
import { cn } from '@/lib/utils';

type GrowLineProps = {
  axis?: 'x' | 'y';
  /** Tie the growth to scroll position instead of playing once in view. */
  scrub?: boolean;
  className?: string;
};

/**
 * A decorative line (or ruler strip) that grows from its start edge.
 * Give it size and colour through className.
 */
export function GrowLine({ axis = 'x', scrub = false, className }: GrowLineProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 80%', 'end 60%'] });
  const key = axis === 'y' ? 'scaleY' : 'scaleX';
  const origin = axis === 'y' ? 'origin-top' : 'origin-left';

  if (scrub) {
    return (
      <motion.div
        ref={ref}
        aria-hidden="true"
        style={{ [key]: reduce ? 1 : scrollYProgress }}
        className={cn(origin, className)}
      />
    );
  }
  return (
    <motion.div
      ref={ref}
      aria-hidden="true"
      initial={{ [key]: 0 }}
      whileInView={{ [key]: 1 }}
      viewport={{ once: true, margin: '-10% 0px' }}
      transition={{ duration: duration.reveal * 2, ease: ease.brand }}
      className={cn(origin, className)}
    />
  );
}
