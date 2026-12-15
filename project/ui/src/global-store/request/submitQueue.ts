import type { Draft } from '../draft/draftStore';
import { finishSend } from './finishSend';
import { outcomeStore } from './outcomeStore';
import { submitPicks } from './submitPicks';

export const submitQueue = async (drafts: Draft[]) => {
  for (const [index, draft] of drafts.entries()) {
    if (await submitPicks([draft], undefined, undefined, false)) continue;
    if (index) {
      outcomeStore.setState(({ result }) => ({
        result: result && { ...result, message: `${result.message} (se enviaron ${index} de ${drafts.length})` },
      }));
    }
    return;
  }
  finishSend();
};
