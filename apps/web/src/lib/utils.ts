import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

/**
 * tailwind-merge only knows Tailwind's built-in names. Without this it reads
 * our token sizes (text-h2, text-lead ...) as colours, so `cn('text-h2',
 * 'text-brand')` silently drops the size. Keep these lists in step with the
 * @theme tokens in globals.css.
 */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [
        {
          text: [
            'display',
            'h1',
            'h2',
            'h3',
            'h4',
            'lead',
            'body',
            'small',
            'eyebrow',
            'numeral',
            'quote',
            'dropcap',
          ],
        },
      ],
      shadow: [{ shadow: ['card', 'lift', 'glow'] }],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
