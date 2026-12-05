'use client';

import { motion } from 'motion/react';
import { duration, ease, stagger } from '@/lib/motion';

const RINGS = [12, 20, 29, 39, 50, 62, 75];

/**
 * The designed stand-in drawn inside <PortraitFrame> until the photo
 * exists: rings radiating from a low apricot sun and a large monogram.
 */
export function PortraitArt({ monogram, label }: { monogram: string; label: string }) {
  return (
    <div role="img" aria-label={label} className="absolute inset-0">
      <svg
        viewBox="0 0 100 125"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 size-full text-inverse-foreground/20"
      >
        {RINGS.map((r, i) => (
          <motion.circle
            key={r}
            cx="50"
            cy="103"
            r={r}
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{
              duration: duration.reveal * 2.2,
              ease: ease.inOut,
              delay: 0.3 + i * stagger,
            }}
          />
        ))}
      </svg>
      <motion.span
        aria-hidden="true"
        className="absolute inset-x-0 top-[26%] text-center font-display text-numeral text-inverse-foreground/90 italic"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: duration.reveal * 1.4, ease: ease.brand, delay: 0.5 }}
      >
        {monogram}
      </motion.span>
    </div>
  );
}
