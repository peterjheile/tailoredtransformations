'use client';

import { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { RotateCcw } from 'lucide-react';
import { type ContactPageContent, fill } from '@/content/contact';
import { duration, ease } from '@/lib/motion';
import { CtaLink } from '../cta-link';
import { Emphasis } from '../emphasis';
import { GrowLine } from '../grow-line';

type Props = {
  content: ContactPageContent['success'];
  name: string;
  email: string;
  onAgain: () => void;
};

/** The thank-you note that replaces the form. Takes focus so it is announced. */
export function FormSuccess({ content, name, email, onAgain }: Props) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => headingRef.current?.focus(), []);

  const firstName = name.split(/\s+/)[0] || name;
  const [before, after = ''] = content.title.split('{name}');
  const [bodyBefore, bodyAfter = ''] = content.body.split('{email}');

  return (
    <div className="flex flex-col items-start gap-8 py-2">
      <StitchedSeal />
      <div className="flex flex-col gap-4">
        <p className="text-eyebrow text-success uppercase">{content.eyebrow}</p>
        <h2 ref={headingRef} tabIndex={-1} className="text-h1 outline-none">
          {firstName ? (
            <>
              {before}
              <Emphasis onMount delay={0.6}>
                {firstName}
                {after}
              </Emphasis>
            </>
          ) : (
            fill(content.title, { name: '' }).replace(/,\s*\./, '.')
          )}
        </h2>
        <p className="max-w-prose-narrow text-lead text-muted-foreground">
          {bodyBefore}
          {email && <strong className="font-semibold text-foreground">{email}</strong>}
          {bodyAfter}
        </p>
      </div>

      <GrowLine className="h-4 w-full bg-ruler text-brand/30" />

      <div className="flex w-full flex-col gap-4">
        <p className="text-eyebrow text-muted-foreground uppercase">{content.meanwhile}</p>
        <div className="flex flex-wrap gap-3">
          {content.links.map((link, i) => (
            <CtaLink
              key={link.href}
              href={link.href}
              tone={i === 0 ? 'primary' : 'secondary'}
              arrow={i === 0}
            >
              {link.label}
            </CtaLink>
          ))}
        </div>
        <button
          type="button"
          onClick={onAgain}
          className="mt-2 inline-flex w-fit items-center gap-2 text-small font-semibold text-brand underline-offset-4 hover:underline"
        >
          <RotateCcw aria-hidden="true" className="size-3.5" />
          {content.again}
        </button>
      </div>
    </div>
  );
}

/** A tick stitched inside a slowly turning dashed ring. Decorative. */
function StitchedSeal() {
  return (
    <div
      aria-hidden="true"
      className="relative grid size-24 place-items-center rounded-full bg-success/10 text-success"
    >
      <motion.svg
        viewBox="0 0 100 100"
        className="absolute inset-0 size-full"
        initial={{ rotate: -90, opacity: 0 }}
        animate={{ rotate: 0, opacity: 1 }}
        transition={{ duration: duration.reveal * 1.6, ease: ease.brand }}
      >
        <circle
          cx="50"
          cy="50"
          r="46"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeDasharray="5 5"
          opacity="0.6"
        />
      </motion.svg>
      <svg viewBox="0 0 48 48" className="size-11">
        <motion.path
          d="M12 25 L21 34 L37 15"
          fill="none"
          stroke="currentColor"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: duration.reveal, ease: ease.inOut, delay: 0.25 }}
        />
      </svg>
    </div>
  );
}
