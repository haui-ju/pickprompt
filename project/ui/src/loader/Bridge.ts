import type { LogEntry } from '@pickprompt/common/logLimits';
import type { AttachmentInput } from '@pickprompt/common/attachmentSchema';

import type { Connection } from '../connection/Connection';
import type { readTextSelection } from '../selection/readTextSelection';
import type { startArea } from '../selection/startArea';

export interface PanelApi {
  open: (pick: boolean) => void;
  toggle: () => void;
}

export interface Bridge {
  url: string;
  key: string;
  pick: boolean;
  logo: string;
  logs: LogEntry[];
  panel?: PanelApi;
  capture?: (element: Element) => Promise<Blob>;
  pause?: () => boolean;
  selection?: { readText: typeof readTextSelection; startArea: typeof startArea };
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
