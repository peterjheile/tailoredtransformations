'use client';

import { motion } from 'motion/react';
import { duration, ease } from '@/lib/motion';
import { cn } from '@/lib/utils';

type EmphasisProps = {
  children: React.ReactNode;
  /** Seconds before the underline starts drawing. */
  delay?: number;
  /** Draw when scrolled into view (default) or straight away (hero). */
  onMount?: boolean;
  /** Use inside bg-inverse bands. */
  inverse?: boolean;
  className?: string;
};

/**
 * The italic serif word at the end of a headline, with a hand-drawn
 * apricot stroke underneath that draws itself in. Decorative stroke only:
 * the word itself is a plain <em>.
 */
export function Emphasis({
  children,
  delay = 0.2,
  onMount = false,
  inverse = false,
  className,
}: EmphasisProps) {
  const draw = { pathLength: 1, opacity: 1 };
  const transition = { duration: duration.reveal * 1.4, ease: ease.inOut, delay };
  return (
    <em
      className={cn(
        'relative inline-block whitespace-nowrap',
        inverse ? 'text-inverse-brand' : 'text-brand',
        className,
      )}
    >
      {children}
      <motion.svg
        aria-hidden="true"
        viewBox="0 0 200 16"
        preserveAspectRatio="none"
        className="pointer-events-none absolute -bottom-[0.06em] left-[2%] h-[0.22em] w-[96%] overflow-visible text-highlight"
      >
        <motion.path
          d="M3 11 C 48 4, 110 3, 197 8"
          fill="none"
          stroke="currentColor"
          strokeWidth="3.5"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          initial={{ pathLength: 0, opacity: 0 }}
          {...(onMount
            ? { animate: draw }
            : { whileInView: draw, viewport: { once: true, margin: '-10% 0px' } })}
          transition={transition}
        />
      </motion.svg>
    </em>
  );
}
