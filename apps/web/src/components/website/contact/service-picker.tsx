'use client';

import { Check } from 'lucide-react';
import { NOT_SURE } from '@/content/contact';
import { cn } from '@/lib/utils';
import { Swatch } from '../swatch';
import type { ImageAsset } from '@/content/types';
import Image from 'next/image';

export type ServiceOption = {
  slug: string;
  title: string;
  shortTitle: string;
  number: string;
  image?: ImageAsset;
};
type Props = {
  name: string;
  options: ServiceOption[];
  value: string;
  onChange: (value: string) => void;
  notSureLabel: string;
  notSureNote: string;
  numberPrefix: string;
  invalid?: boolean;
  describedBy?: string;
  labelledBy: string;
  /** id of the first radio, for "jump to field" links. */
  firstId: string;
};

const tile = cn(
  'group relative flex cursor-pointer items-center gap-4 rounded-xl border border-border bg-background p-3 pr-10',
  'transition-[border-color,background-color,box-shadow] duration-(--duration-base) ease-brand',
  'hover:border-foreground/30',
  'has-checked:border-brand has-checked:bg-brand-subtle has-checked:shadow-sm',
  'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring',
);

/**
 * "Service of interest" as a row of fabric swatches: native radio buttons
 * (keyboard and screen readers work as usual) dressed as swatch tiles. The
 * swatch for each service matches the one it wears on /services.
 */
export function ServicePicker({
  name,
  options,
  value,
  onChange,
  notSureLabel,
  notSureNote,
  numberPrefix,
  invalid,
  describedBy,
  labelledBy,
  firstId,
}: Props) {
  const all: ServiceOption[] = [
    ...options,
    {
      slug: NOT_SURE,
      title: notSureLabel,
      shortTitle: notSureLabel,
      number: '',
    },
  ];
  return (
    <div
      role="radiogroup"
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      aria-invalid={invalid || undefined}
      className="grid gap-3 sm:grid-cols-2"
    >
      {all.map((option, i) => {
        const isNotSure = option.slug === NOT_SURE;
        return (
          <label key={option.slug} className={cn(tile, invalid && 'border-destructive/60')}>
            <input
              type="radio"
              id={i === 0 ? firstId : undefined}
              name={name}
              value={option.slug}
              checked={value === option.slug}
              onChange={() => onChange(option.slug)}
              className="sr-only"
            />
            {isNotSure ? (
              <span
                aria-hidden="true"
                className="grid h-14 w-11 shrink-0 place-items-center rounded-t-md border border-dashed border-foreground/30 font-display text-h3 text-muted-foreground italic transition-transform duration-(--duration-slow) ease-spring group-has-checked:-rotate-6 group-has-checked:border-brand group-has-checked:text-brand"
              >
                ?
              </span>
            ) : (
              <Swatch
                index={i}
                size="sm"
                image={option.image}
                sizes="128px"
                quality={90}
                decorative
                className="h-14 w-11 shrink-0 rounded-t-md transition-transform duration-(--duration-slow) ease-spring [--pinked-size:0.5rem] group-has-checked:-rotate-6"
              />
            )}
            <span className="flex min-w-0 flex-col gap-0.5">
              <span className="font-mono text-eyebrow font-normal text-muted-foreground uppercase">
                {isNotSure ? notSureNote : `${numberPrefix} ${option.number}`}
              </span>
              <span className="text-small leading-snug font-semibold text-foreground">
                {option.title}
              </span>
            </span>
            <span
              aria-hidden="true"
              className="absolute top-3 right-3 grid size-5 scale-50 place-items-center rounded-full bg-brand text-brand-foreground opacity-0 transition-[opacity,scale] duration-(--duration-base) ease-spring group-has-checked:scale-100 group-has-checked:opacity-100"
            >
              <Check className="size-3" strokeWidth={3} />
            </span>
          </label>
        );
      })}
    </div>
  );
}
