import type { AttachmentInput } from '@pickprompt/common/attachmentSchema';
import type { InsertPosition } from '@pickprompt/common/insertPositions';
import type { LogEntry } from '@pickprompt/common/logLimits';
import type { PickedElement } from '@pickprompt/common/pickedElement';

import type { Measurable } from '../../lib/geometry';
import type { Draft } from '../draft/draftStore';

export interface SentRequest {
  id: string;
  element: Element;
  box?: Measurable;
  target: PickedElement;
  question: string;
  template?: string;
  position?: InsertPosition;
  picks?: Draft[];
  message?: string;
  attachments?: AttachmentInput[];
  logs?: LogEntry[];
  interrupted?: boolean;
  queued?: boolean;
}
