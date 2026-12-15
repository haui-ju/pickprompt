import { dismissOutcome } from './dismissOutcome';
import { requestStore } from './requestStore';

export const clearFinished = () => {
  if (!requestStore.getState().requests.length) dismissOutcome();
};
