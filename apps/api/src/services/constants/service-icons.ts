export const SERVICE_ICONS = [
  'compass',
  'flask',
  'sprout',
  'users',
  'mic',
  'user',
  'briefcase',
  'building',
  'refresh',
  'message',
  'route',
  'linkedin',
  'mail',
  'phone',
  'map-pin',
  'clock',
  'calendar',
] as const;

export type ServiceIcon = (typeof SERVICE_ICONS)[number];
