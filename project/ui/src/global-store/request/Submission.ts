import type { AttachmentInput } from '@pickprompt/common/attachmentSchema';
import type { InsertPosition } from '@pickprompt/common/insertPositions';
import type { LogEntry } from '@pickprompt/common/logLimits';

import type { Measurable } from '../../lib/geometry';

export interface Submission {
  attachments?: AttachmentInput[];
  logs?: LogEntry[];
  template?: string;
  position?: InsertPosition;
  retryOf?: string;
  box?: Measurable;
  queued?: boolean;
}
