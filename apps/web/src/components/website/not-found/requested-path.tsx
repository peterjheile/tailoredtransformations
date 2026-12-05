'use client';

import { useSyncExternalStore } from 'react';

const noop = () => () => {};
const readPath = () => {
  const { pathname } = window.location;
  try {
    return decodeURI(pathname);
  } catch {
    return pathname;
  }
};

/**
 * Echoes the address that wasn't found. Read in the browser only, so the
 * 404 itself stays a static page; renders nothing on the server or for "/".
 */
export function RequestedPath({ label }: { label: string }) {
  const path = useSyncExternalStore(noop, readPath, () => '');
  if (!path || path === '/') return null;
  return (
    <p className="flex max-w-full flex-wrap items-center gap-x-3 gap-y-1.5 text-small text-muted-foreground">
      <span>{label}</span>
      <code className="max-w-full truncate rounded-md border border-dashed border-foreground/20 bg-background/70 px-2.5 py-1 font-mono text-foreground line-through decoration-highlight decoration-2">
        {path}
      </code>
    </p>
  );
}
