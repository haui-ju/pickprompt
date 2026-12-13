import type { AttachmentInput } from '@pickprompt/common/attachmentSchema';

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
  dialogs?: {
    history: (connection: Connection) => void;
    preview: (attachment: AttachmentInput) => void;
  };
  minimize: () => void;
}

declare global {
  interface Window {
    __pp?: Bridge;
    __ppKey?: string;
  }
}
