import type { Connection } from '../connection/Connection';

export interface PanelApi {
  open: (pick: boolean) => void;
  toggle: () => void;
}

export interface Bridge {
  url: string;
  key: string;
  pick: boolean;
  panel?: PanelApi;
  capture?: (element: Element) => Promise<Blob>;
  history?: (connection: Connection) => void;
  minimize: () => void;
}

declare global {
  interface Window {
    __pp?: Bridge;
    __ppKey?: string;
  }
}
