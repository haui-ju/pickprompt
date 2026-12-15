import { draftStore } from './draftStore';
import { writtenDrafts } from './writtenDrafts';
import { useStore } from '../../lib/store';

export const useCanSendDrafts = () => useStore(draftStore, () => writtenDrafts().length > 0);
