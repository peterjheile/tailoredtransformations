'use client';

import { motion } from 'motion/react';
import { duration, ease, stagger } from '@/lib/motion';

type FanCardProps = {
  /** Final rotation in degrees. */
  angle: number;
  /** Final sideways shift, as a % of the card's width. */
  shift: number;
  index: number;
  children: React.ReactNode;
};

/**
 * One swatch in the hero's swatch book. Cards start stacked and fan out
 * from a shared pivot below them, like a sample book being opened.
 */
export function FanCard({ angle, shift, index, children }: FanCardProps) {
  return (
    <motion.div
      className="absolute bottom-0 left-[29%] w-[42%] origin-[50%_190%]"
      style={{ zIndex: index }}
      initial={{ rotate: 0, x: '0%', opacity: 0, y: 24 }}
      animate={{ rotate: angle, x: `${shift}%`, opacity: 1, y: 0 }}
      whileHover={{ y: -14 }}
      transition={{
        duration: duration.reveal * 1.6,
        ease: ease.brand,
        delay: 0.35 + index * stagger,
      }}
    >
      {children}
    </motion.div>
  );
}
