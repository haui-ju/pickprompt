import { threadStore } from '../thread/threadStore';
import { endedLive } from './endedLive';
import { findRequest } from './findRequest';
import { markOf } from './markOf';
import { openInThread } from './openInThread';
import { outcomeStore } from './outcomeStore';
import { requestStore } from './requestStore';

const INTERRUPTED = 'Pedido interrumpido';

export const showInterrupted = (id: string) => {
  const request = findRequest(id);
  if (!request || request.interrupted) return;
  if (!request.queued) openInThread(request);
  threadStore.getState().showAnswer(id, { status: 'error', message: INTERRUPTED });
  requestStore.setState(state => ({
    requests: state.requests.map(item => (item.id === id ? { ...item, interrupted: true } : item)),
  }));
  outcomeStore.setState({
    live: endedLive(outcomeStore.getState(), id, Date.now()),
    result: { status: 'failed', message: INTERRUPTED },
    cardTarget: markOf(request),
  });
};
