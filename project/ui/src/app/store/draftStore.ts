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
  remove: (index: number) => void;
  moveUp: (index: number) => void;
}

export const draftStore = createStore<DraftState>()(set => ({
  drafts: [],
  remove: index => set(state => ({ drafts: state.drafts.filter((_, item) => item !== index), editing: undefined })),
  moveUp: index =>
    set(state => {
      const drafts = [...state.drafts];
      [drafts[index - 1], drafts[index]] = [drafts[index], drafts[index - 1]];
      return { drafts, editing: undefined };
    }),
}));

export const collectPicks = (current?: Draft) => {
  const { drafts, editing } = draftStore.getState();
  if (!current) return drafts;
  if (editing === undefined) return [...drafts, current];
  return drafts.map((draft, index) => (index === editing ? current : draft));
};
