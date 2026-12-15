import type { DraftState } from './draftStore';

export const textOf = ({ drafts, mode, message }: Pick<DraftState, 'drafts' | 'mode' | 'message'>, index: number) =>
  mode === 'single' ? message : (drafts[index]?.text ?? '');
