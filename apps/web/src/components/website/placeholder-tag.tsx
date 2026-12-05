/** Small label on stand-in images so nobody ships them by accident. */
export function PlaceholderTag() {
  return (
    <span className="absolute top-3 left-3 rounded-full bg-background/85 px-3 py-1 text-small font-semibold text-muted-foreground shadow-xs backdrop-blur">
      Placeholder image
    </span>
  );
}
