import type { AttachmentInput } from '@pickprompt/common/attachmentSchema';
import type { InsertPosition } from '@pickprompt/common/insertPositions';
import { createStore } from 'zustand/vanilla';

interface ComposerState {
  text: string;
  attachments: AttachmentInput[];
  position?: InsertPosition;
}

export const composerStore = createStore<ComposerState>()(() => ({ text: '', attachments: [] }));
