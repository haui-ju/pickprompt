import type { ShortcutsView } from '@pickprompt/common/shortcutKeys';
import type { LogEntry } from '@pickprompt/common/logLimits';
import type { AttachmentInput } from '@pickprompt/common/attachmentSchema';

import type { MarkdownContext } from '../markdown/buildMarkdown';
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
  markdown?: (context: MarkdownContext) => Promise<void>;
  pause?: () => boolean;
  selection?: { readText: typeof readTextSelection; startArea: typeof startArea };
  dialogs?: {
    history: (connection: Connection) => void;
    preview: (attachment: AttachmentInput) => void;
    shortcuts: (connection: Connection, current: ShortcutsView, onChange: (shortcuts: ShortcutsView) => void) => void;
  };
  minimize: () => void;
}

declare global {
  interface Window {
    __pp?: Bridge;
    __ppKey?: string;
  }
}
