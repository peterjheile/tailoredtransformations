'use client';

import { useEffect, useId, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, X } from 'lucide-react';
import { site } from '@/content/site';
import { duration, ease } from '@/lib/motion';
import { CtaLink } from './cta-link';

/** Menu button + drop-down panel for small screens. */
export function MobileNav() {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  // Links close the menu on click; Escape closes it too.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? 'Close menu' : 'Open menu'}
        className="grid size-11 place-items-center rounded-full text-foreground transition-colors duration-(--duration-fast) hover:bg-accent"
      >
        {open ? (
          <X className="size-5" aria-hidden="true" />
        ) : (
          <Menu className="size-5" aria-hidden="true" />
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            id={panelId}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: duration.base, ease: ease.brand }}
            className="absolute inset-x-0 top-full border-b border-border bg-background px-gutter pt-2 pb-6 shadow-card"
          >
            <nav aria-label="Mobile">
              <ul className="flex flex-col">
                {site.nav.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className="block border-b border-border py-4 text-h4 text-foreground no-underline"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
              <CtaLink
                href={site.primaryCta.href}
                className="mt-6 w-full"
                onClick={() => setOpen(false)}
              >
                {site.primaryCta.label}
              </CtaLink>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
