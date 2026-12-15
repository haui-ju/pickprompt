import { recoverInflight } from '../../lib/connection';
import { addActivity } from '../request/addActivity';
import { outcomeStore } from '../request/outcomeStore';
import { receiveQueue } from '../request/receiveQueue';
import { requestStore } from '../request/requestStore';
import { showInterrupted } from '../request/showInterrupted';
import { showReply } from '../request/showReply';
import { serverStore } from '../server/serverStore';
import { session } from '../session/session';
import { templateStore } from '../template/templateStore';
import type { BusMessage } from './BusMessage';

export const routeMessage = (message: BusMessage) => {
  if (message.type === 'agent') {
    return serverStore.setState({ agentConnected: message.connected, rejectedOrigin: undefined });
  }
  if (message.type === 'theme') return serverStore.getState().applyTheme(message.theme);
  if (message.type === 'shortcuts') return serverStore.getState().applyShortcuts(message.shortcuts);
  if (message.type === 'rejected') return serverStore.setState({ rejectedOrigin: message.origin });
  if (message.type === 'server') {
    if (message.up) void templateStore.getState().load();
    return serverStore.setState({ down: !message.up });
  }
  if (message.type === 'queue') return receiveQueue(message.active, message.waiting);
  if (message.type === 'reply') return showReply(message.id, message);
  if (message.type === 'interrupted') return showInterrupted(message.id);
  if (message.type === 'activity') {
    const { liveId, live } = outcomeStore.getState();
    if (liveId === message.id) outcomeStore.setState({ live: addActivity(live, message) });
    return;
  }
  const ids = requestStore.getState().requests.map(request => request.id);
  void recoverInflight(session.connection, ids, recovered => {
    if (recovered.type === 'reply') showReply(recovered.id, recovered);
    if (recovered.type === 'interrupted') showInterrupted(recovered.id);
  });
};
