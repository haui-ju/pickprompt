import { findRequest } from './findRequest';
import { outcomeStore } from './outcomeStore';
import { requestStore } from './requestStore';
import { startLive } from './startLive';

export const receiveQueue = (active: string | undefined, waiting: string[]) => {
  requestStore.setState({ queue: { active, waiting } });
  if (active && findRequest(active) && outcomeStore.getState().liveId !== active) startLive(active);
};
