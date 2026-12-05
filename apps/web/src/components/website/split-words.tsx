'use client';

import { motion } from 'motion/react';
import { duration, ease, stagger } from '@/lib/motion';

type SplitWordsProps = {
  text: string;
  /** Seconds before the first word starts. */
  delay?: number;
};

/**
 * Headline reveal: each word rises out of its own mask, one after another.
 * Use inside an <h1>/<h2>; the text stays real text for search and screen
 * readers. Under reduced motion (MotionProvider) the words simply appear.
 */
export function SplitWords({ text, delay = 0 }: SplitWordsProps) {
  const words = text.split(' ');
  return (
    <>
      {words.map((word, i) => (
        <span key={`${word}-${i}`}>
          <span className="-mb-[0.18em] inline-block overflow-hidden pb-[0.18em] align-bottom">
            <motion.span
              className="inline-block"
              initial={{ y: '110%' }}
              animate={{ y: 0 }}
              transition={{
                duration: duration.reveal,
                ease: ease.brand,
                delay: delay + i * stagger,
              }}
            >
              {word}
            </motion.span>
          </span>
          {i < words.length - 1 && ' '}
        </span>
      ))}
    </>
  );
}
