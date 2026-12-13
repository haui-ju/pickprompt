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

export type MessageMode = 'single' | 'each';

interface DraftState {
  drafts: Draft[];
  mode: MessageMode;
  message: string;
  editing?: number;
  pinsHidden: boolean;
  listOpen: boolean;
  setMode: (mode: MessageMode) => void;
  update: (index: number, changes: Partial<Draft>) => void;
  remove: (index: number) => void;
}

export const draftStore = createStore<DraftState>()(set => ({
  drafts: [],
  mode: 'single',
  message: '',
  pinsHidden: false,
  listOpen: false,
  setMode: mode =>
    set(({ drafts, message, mode: current }) => {
      if (mode === current) return {};
      if (mode === 'single') {
        const joined = drafts
          .map(draft => draft.text)
          .filter(Boolean)
          .join('\n');
        return { mode, message: joined, drafts: drafts.map(draft => ({ ...draft, text: '' })) };
      }
      return { mode, message: '', drafts: drafts.map((draft, index) => (index ? draft : { ...draft, text: message })) };
    }),
  update: (index, changes) =>
    set(state => ({ drafts: state.drafts.map((draft, item) => (item === index ? { ...draft, ...changes } : draft)) })),
  remove: index => set(state => ({ drafts: state.drafts.filter((_, item) => item !== index), editing: undefined })),
}));

export const textOf = ({ drafts, mode, message }: Pick<DraftState, 'drafts' | 'mode' | 'message'>, index: number) =>
  mode === 'single' ? message : (drafts[index]?.text ?? '');

export const writtenDrafts = () => {
  const { drafts, mode, message } = draftStore.getState();
  if (mode === 'single') return message.trim() ? drafts : [];
  return drafts.filter(draft => draft.text.trim());
};
