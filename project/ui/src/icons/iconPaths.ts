export const ICON_PATHS = {
  send: 'M5 12h14M13 6l6 6-6 6',
  alert: 'M12 3 2 20h20Z M12 10v4M12 17h.01',
} as const;

export type IconName = keyof typeof ICON_PATHS;
