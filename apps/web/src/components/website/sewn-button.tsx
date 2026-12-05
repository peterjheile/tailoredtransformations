import { cn } from '@/lib/utils';

/**
 * A four-hole button sewn on with a cross stitch. Decorative marker for
 * steps; colour the face with bg-* and the thread with text-*.
 */
export function SewnButton({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'relative grid size-12 place-items-center rounded-full shadow-sm ring-1 ring-foreground/10',
        className,
      )}
    >
      <span className="absolute inset-1.5 rounded-full border border-dashed border-current opacity-30" />
      <svg viewBox="0 0 24 24" className="size-6">
        <path
          d="M7.5 7.5 16.5 16.5M16.5 7.5 7.5 16.5"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        {[
          [7.5, 7.5],
          [16.5, 7.5],
          [7.5, 16.5],
          [16.5, 16.5],
        ].map(([cx, cy]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="2.1" className="fill-current opacity-35" />
        ))}
      </svg>
    </span>
  );
}
