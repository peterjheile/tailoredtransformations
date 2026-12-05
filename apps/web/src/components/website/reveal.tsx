'use client';

import { motion } from 'motion/react';
import { duration, ease, fadeUp, stagger } from '@/lib/motion';

type RevealProps = React.ComponentProps<typeof motion.div> & {
  /** Render as a list item when used directly inside <ul>/<ol>. */
  as?: 'div' | 'li';
  /** Position in a staggered group (0, 1, 2 ...). */
  index?: number;
  /** Animate on mount instead of on scroll (for the hero). */
  onMount?: boolean;
};

/**
 * Subtle fade-up when the element scrolls into view. Reduced motion is
 * handled by <MotionProvider> (reducedMotion="user"): movement is dropped
 * and only the fade remains.
 */
export function Reveal({
  as = 'div',
  index = 0,
  onMount = false,
  transition,
  ...props
}: RevealProps) {
  // motion.li shares motion.div's props apart from the element type
  const Component = (as === 'li' ? motion.li : motion.div) as typeof motion.div;
  const t = { duration: duration.reveal, ease: ease.brand, delay: index * stagger, ...transition };
  if (onMount) {
    return (
      <Component initial={fadeUp.initial} animate={fadeUp.whileInView} transition={t} {...props} />
    );
  }
  return (
    <Component
      initial={fadeUp.initial}
      whileInView={fadeUp.whileInView}
      viewport={fadeUp.viewport}
      transition={t}
      {...props}
    />
  );
}
