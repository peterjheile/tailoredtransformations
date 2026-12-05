'use client';

import { useEffect, useRef } from 'react';
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from 'motion/react';
import { duration, ease } from '@/lib/motion';

type CountUpProps = { value: number; suffix?: string };

/**
 * A number that counts up from 0 when it scrolls into view. Renders the
 * final value on the server (and for reduced motion), so nothing is lost
 * without JavaScript. Screen readers get the final value only.
 */
export function CountUp({ value, suffix = '' }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-15% 0px' });
  const reduce = useReducedMotion();
  const current = useMotionValue(value);
  const shown = useTransform(current, (v) => Math.round(v).toString());

  useEffect(() => {
    if (reduce) return;
    if (!inView) {
      current.set(0); // off-screen: reset quietly, then count when seen
      return;
    }
    const controls = animate(current, value, { duration: duration.count, ease: ease.brand });
    return () => controls.stop();
  }, [inView, reduce, value, current]);

  return (
    <span ref={ref}>
      <span className="sr-only">
        {value}
        {suffix}
      </span>
      <span aria-hidden="true">
        <motion.span>{shown}</motion.span>
        {suffix}
      </span>
    </span>
  );
}
