import { draftStore } from '../draft/draftStore';
import { writtenDrafts } from '../draft/writtenDrafts';
import { submitPicks } from './submitPicks';
import { submitQueue } from './submitQueue';

export const sendDrafts = () => {
  const { mode, message, queued } = draftStore.getState();
  const drafts = writtenDrafts();
  if (mode === 'each' && queued) return void submitQueue(drafts);
  void submitPicks(drafts, mode === 'single' ? message : undefined);
};
