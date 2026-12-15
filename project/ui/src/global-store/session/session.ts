import type { LogEntry } from '@pickprompt/common/logLimits';
import type { AttachmentInput } from '@pickprompt/common/attachmentSchema';

import type { MarkdownContext } from '../../lib/markdown';
import type { Connection } from '../../lib/connection';
import type { Point } from '../../lib/geometry';
import type { Found } from '../../lib/pick';
import type { AreaHandlers } from '../../lib/selection';

export interface Session {
  host: Element;
  connection: Pick<
    Connection,
    'sendEvent' | 'sendPicks' | 'getEvent' | 'locate' | 'open' | 'saveTheme' | 'remove' | 'giveUp' | 'templates'
  >;
  capture: (element: Element) => Promise<Blob>;
  readSelection?: (start: Point, end: Point) => Promise<Found | undefined>;
  copyMarkdown?: (context: MarkdownContext) => Promise<void>;
  setPickKey?: (signature: string) => void;
  openShortcuts?: () => Promise<void>;
  logs?: () => LogEntry[];
  togglePause?: () => Promise<boolean | undefined>;
  drawArea?: (handlers: AreaHandlers) => Promise<(() => void) | undefined>;
  openHistory: () => Promise<void>;
  preview: (attachment: AttachmentInput) => Promise<void>;
  markDurationMs: number;
  minimize?: () => void;
}

export const session = {} as Session;
