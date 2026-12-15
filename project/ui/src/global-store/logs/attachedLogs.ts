import { logStore } from './logStore';
import { matchingLogs } from './matchingLogs';

export const attachedLogs = () => {
  const { enabled, prefix } = logStore.getState();
  return enabled ? matchingLogs(prefix) : undefined;
};
