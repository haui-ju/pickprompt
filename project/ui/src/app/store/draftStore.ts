import type { AttachmentInput } from '@pickprompt/common/attachmentSchema';
import type { InsertPosition } from '@pickprompt/common/insertPositions';
import type { PickedElement } from '@pickprompt/common/pickedElement';
import { createStore } from 'zustand/vanilla';

export interface Draft {
  element: Element;
  target: PickedElement;
  text: string;
  template?: string;
  position?: InsertPosition;
  attachments: AttachmentInput[];
  locating?: Promise<PickedElement['source']>;
}

interface DraftState {
  drafts: Draft[];
  editing?: number;
  pinsHidden: boolean;
  listOpen: boolean;
  update: (index: number, changes: Partial<Draft>) => void;
  remove: (index: number) => void;
}

export const draftStore = createStore<DraftState>()(set => ({
  drafts: [],
  pinsHidden: false,
  listOpen: false,
  update: (index, changes) =>
    set(state => ({ drafts: state.drafts.map((draft, item) => (item === index ? { ...draft, ...changes } : draft)) })),
  remove: index => set(state => ({ drafts: state.drafts.filter((_, item) => item !== index), editing: undefined })),
}));

export const writtenDrafts = () => draftStore.getState().drafts.filter(draft => draft.text.trim());
