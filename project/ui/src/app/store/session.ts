import type { Connection } from '../../connection/Connection';

export interface Session {
  host: Element;
  connection: Pick<
    Connection,
    'sendEvent' | 'sendPicks' | 'getEvent' | 'locate' | 'open' | 'saveTheme' | 'remove' | 'giveUp' | 'templates'
  >;
  capture: (element: Element) => Promise<Blob>;
  openHistory: () => Promise<void>;
  markDurationMs: number;
  minimize?: () => void;
}

export const session = {} as Session;
