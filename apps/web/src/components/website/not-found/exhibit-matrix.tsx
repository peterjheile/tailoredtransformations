'use client';

import { motion } from 'motion/react';
import { ArrowRight, ArrowUp } from 'lucide-react';
import type { NotFoundContent } from '@/content/not-found';
import { duration, ease } from '@/lib/motion';
import { cn } from '@/lib/utils';

const SEARCH_DELAY = 0.9;
const SEARCH_DURATION = duration.reveal * 3.4;

/**
 * The 404 joke as a consulting exhibit: a 2×2 matrix whose dot ("this
 * page") searches every quadrant and settles in "You are here". Decorative:
 * the headline carries the message.
 */
export function ExhibitMatrix({
  content,
  className,
}: {
  content: NotFoundContent['exhibit'];
  className?: string;
}) {
  const last = content.quadrants.length - 1;

  return (
    <figure
      aria-hidden="true"
      className={cn('rounded-2xl bg-card p-6 text-card-foreground shadow-lift sm:p-8', className)}
    >
      <div className="flex flex-col gap-1">
        <p className="font-mono text-eyebrow font-normal text-muted-foreground uppercase">
          {content.label}
        </p>
        <p className="text-h4 font-semibold">{content.title}</p>
      </div>

      <div className="mt-6 grid grid-cols-[auto_minmax(0,1fr)] gap-3">
        {/* y axis */}
        <div className="flex flex-col items-center justify-center gap-2 text-small text-muted-foreground">
          <ArrowUp className="size-3.5" />
          <span className="rotate-180 [writing-mode:vertical-rl]">{content.yAxis}</span>
        </div>

        <div className="relative">
          <div className="grid aspect-square grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border">
            {content.quadrants.map((label, i) => (
              <div
                key={label}
                className={cn(
                  'flex p-3 text-small sm:p-4',
                  i < 2 ? 'items-start' : 'items-end',
                  i % 2 === 0 ? 'justify-start text-left' : 'justify-end text-right',
                  i === last
                    ? 'bg-highlight-subtle font-semibold text-highlight-subtle-foreground'
                    : 'bg-card text-muted-foreground',
                )}
              >
                {label}
              </div>
            ))}
          </div>

          {/* the page, searching every quadrant before it settles */}
          <motion.div
            className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-2"
            initial={{ left: '28%', top: '28%', opacity: 0 }}
            animate={{
              left: ['28%', '28%', '72%', '30%', '70%'],
              top: ['28%', '28%', '26%', '72%', '70%'],
              opacity: [0, 1, 1, 1, 1],
            }}
            transition={{
              duration: SEARCH_DURATION,
              ease: ease.inOut,
              delay: SEARCH_DELAY,
              times: [0, 0.12, 0.42, 0.72, 1],
            }}
          >
            <span className="relative flex size-4">
              <motion.span
                className="absolute inset-0 rounded-full bg-brand/40"
                initial={{ scale: 1, opacity: 0 }}
                animate={{ scale: [1, 2.6], opacity: [0.8, 0] }}
                transition={{
                  duration: duration.reveal * 1.6,
                  ease: ease.brand,
                  delay: SEARCH_DELAY + SEARCH_DURATION,
                  repeat: 2,
                }}
              />
              <span className="relative size-4 rounded-full bg-brand ring-4 ring-card" />
            </span>
            <motion.span
              className="rounded-full bg-foreground px-2.5 py-0.5 text-small font-semibold whitespace-nowrap text-background"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: duration.slow,
                ease: ease.brand,
                delay: SEARCH_DELAY + SEARCH_DURATION,
              }}
            >
              {content.dot}
            </motion.span>
          </motion.div>
        </div>

        {/* x axis */}
        <span />
        <span className="flex items-center justify-center gap-2 text-small text-muted-foreground">
          {content.xAxis}
          <ArrowRight className="size-3.5" />
        </span>
      </div>

      <figcaption className="mt-5 border-t border-dashed border-border pt-4 text-small text-muted-foreground italic">
        {content.source}
      </figcaption>
    </figure>
  );
}
