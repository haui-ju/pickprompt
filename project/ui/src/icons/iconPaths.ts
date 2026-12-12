export const ICON_PATHS = {
  send: 'M5 12h14M13 6l6 6-6 6',
  alert: 'M12 3 2 20h20Z M12 10v4M12 17h.01',
  check: 'M5 13l4 4L19 7',
  info: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z M12 11v5M12 8h.01',
  error: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z M9 9l6 6M15 9l-6 6',
} as const;

export type IconName = keyof typeof ICON_PATHS;
