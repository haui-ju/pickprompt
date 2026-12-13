import type { Connection } from '../../connection/Connection';

export interface Session {
  host: Element;
  connection: Pick<Connection, 'sendEvent' | 'getEvent' | 'locate' | 'open' | 'saveTheme'>;
  markDurationMs: number;
}

export const session = {} as Session;
