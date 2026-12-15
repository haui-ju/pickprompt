import { findRequest } from './findRequest';
import { markOf } from './markOf';
import { outcomeStore } from './outcomeStore';

export const startLive = (id: string) =>
  outcomeStore.setState({
    liveId: id,
    live: { startedAt: Date.now(), steps: [] },
    cardTarget: markOf(findRequest(id)),
  });
