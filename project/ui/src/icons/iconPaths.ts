export const ICON_PATHS = {
  send: 'M5 12h14M13 6l6 6-6 6',
  alert: 'M12 3 2 20h20Z M12 10v4M12 17h.01',
  check: 'M5 13l4 4L19 7',
  info: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z M12 11v5M12 8h.01',
  error: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z M9 9l6 6M15 9l-6 6',
  close: 'M6 6l12 12M18 6 6 18',
  chevron: 'M6 9l6 6 6-6',
  copy: 'M9 9h11v11H9Z M5 15H4V4h11v1',
  monitor: 'M3 4h18v12H3Z M8 20h8M12 16v4',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5',
  moon: 'M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10Z',
  grip: 'M9 6h.01M9 12h.01M9 18h.01M15 6h.01M15 12h.01M15 18h.01',
  minimize: 'M6 12h12',
} as const;

export type IconName = keyof typeof ICON_PATHS;
