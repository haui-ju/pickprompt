import { draftStore, writtenDrafts } from './draftStore';
import { useStore } from './useStore';

export const useCanSendDrafts = () => useStore(draftStore, () => writtenDrafts().length > 0);
