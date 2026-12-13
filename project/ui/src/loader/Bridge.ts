export interface PanelApi {
  open: (pick: boolean) => void;
  toggle: () => void;
}

export interface Bridge {
  url: string;
  key: string;
  pick: boolean;
  panel?: PanelApi;
  minimize: () => void;
}

declare global {
  interface Window {
    __pp?: Bridge;
    __ppKey?: string;
  }
}
