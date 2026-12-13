import type { AttachmentInput } from '@pickprompt/common/attachmentSchema';

import type { Connection } from '../../connection/Connection';

export interface Session {
  host: Element;
  connection: Pick<
    Connection,
    'sendEvent' | 'sendPicks' | 'getEvent' | 'locate' | 'open' | 'saveTheme' | 'remove' | 'giveUp' | 'templates'
  >;
  capture: (element: Element) => Promise<Blob>;
  openHistory: () => Promise<void>;
  preview: (attachment: AttachmentInput) => Promise<void>;
  markDurationMs: number;
  minimize?: () => void;
}

export const session = {} as Session;
