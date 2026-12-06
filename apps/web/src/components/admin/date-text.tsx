'use client';

import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

/** False during server rendering and hydration, true afterwards. */
function useIsClient() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}

const dateOptions: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric' };
const dateTimeOptions: Intl.DateTimeFormatOptions = {
  ...dateOptions,
  hour: 'numeric',
  minute: '2-digit',
};

function relative(date: Date): string | null {
  const seconds = (date.getTime() - Date.now()) / 1000;
  const abs = Math.abs(seconds);
  const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

  if (abs < 60) return 'just now';
  if (abs < 3600) return rtf.format(Math.round(seconds / 60), 'minute');
  if (abs < 86400) return rtf.format(Math.round(seconds / 3600), 'hour');
  if (abs < 86400 * 7) return rtf.format(Math.round(seconds / 86400), 'day');
  return null;
}

/**
 * Shows an ISO timestamp in the admin's own time zone.
 * The server renders a UTC date so hydration matches; the browser then swaps
 * in local time. variant="relative" shows "3 hours ago" for the last week and
 * a date after that; the full date and time is always in the tooltip.
 */
export function DateText({
  value,
  variant = 'date',
  className,
}: {
  value: string;
  variant?: 'date' | 'datetime' | 'relative';
  className?: string;
}) {
  const isClient = useIsClient();
  const date = new Date(value);
  const timeZone = isClient ? undefined : 'UTC';
  const full = date.toLocaleString('en-US', { ...dateTimeOptions, timeZone });

  let text: string;
  if (variant === 'datetime') {
    text = full;
  } else if (variant === 'relative' && isClient) {
    text = relative(date) ?? date.toLocaleDateString('en-US', dateOptions);
  } else {
    text = date.toLocaleDateString('en-US', { ...dateOptions, timeZone });
  }

  return (
    <time dateTime={value} title={full} className={className}>
      {text}
    </time>
  );
}
