'use client';

import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { duration, ease } from '@/lib/motion';
import { cn } from '@/lib/utils';

type RailItem = { id: string; number: string; label: string };

/**
 * Sticky contents list beside the services. Marks the service currently in
 * view and moves an apricot marker along a tape-measure strip to it.
 */
export function ServiceRail({ items, label }: { items: RailItem[]; label: string }) {
  const [active, setActive] = useState(items[0]?.id);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length) setActive(visible[0].target.id);
      },
      // a thin band across the upper middle of the screen
      { rootMargin: '-35% 0px -60% 0px' },
    );
    items.forEach((item) => {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [items]);

  const activeIndex = Math.max(
    0,
    items.findIndex((i) => i.id === active),
  );

  return (
    <nav aria-label={label} className="relative pl-8">
      <div aria-hidden="true" className="absolute inset-y-0 left-0 w-4 bg-ruler-y text-brand/30" />
      <motion.span
        aria-hidden="true"
        className="absolute left-0 h-14 w-[3px] rounded-full bg-highlight"
        animate={{ top: `${(activeIndex / items.length) * 100}%` }}
        transition={{ duration: duration.slow, ease: ease.brand }}
      />
      <ol className="flex flex-col">
        {items.map((item) => {
          const isActive = item.id === active;
          return (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                aria-current={isActive ? 'true' : undefined}
                className={cn(
                  'flex h-14 items-baseline gap-3 no-underline transition-colors duration-(--duration-base)',
                  isActive ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <span
                  className={cn(
                    'font-display text-h4 font-normal italic',
                    isActive && 'text-brand',
                  )}
                >
                  {item.number}
                </span>
                <span className={cn('text-small', isActive ? 'font-semibold' : 'font-medium')}>
                  {item.label}
                </span>
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
